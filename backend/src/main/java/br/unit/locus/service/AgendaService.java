package br.unit.locus.service;

import br.unit.locus.dto.agenda.GerarAgendaRequest;
import br.unit.locus.dto.agenda.PreviaAgendaResponse;
import br.unit.locus.dto.agenda.SlotPreviewResponse;
import br.unit.locus.dto.agenda.VagaResponse;
import br.unit.locus.exception.ConflitoException;
import br.unit.locus.exception.RecursoNaoEncontradoException;
import br.unit.locus.exception.RegraNegocioException;
import br.unit.locus.mapper.AgendaMapper;
import br.unit.locus.model.HorarioDisponivel;
import br.unit.locus.model.InstituicaoServico;
import br.unit.locus.model.Profissional;
import br.unit.locus.model.ServicoHorario;
import br.unit.locus.model.enums.StatusAgendamento;
import br.unit.locus.model.enums.StatusHorario;
import br.unit.locus.repository.AgendamentoRepository;
import br.unit.locus.repository.HorarioDisponivelRepository;
import br.unit.locus.repository.InstituicaoServicoRepository;
import br.unit.locus.repository.ProfissionalRepository;
import br.unit.locus.repository.ServicoHorarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** Agenda das clínicas: geração da grade em lote e gestão das vagas (CDU06, RF06). */
@Service
@RequiredArgsConstructor
public class AgendaService {

    static final int MAXIMO_DIAS_POR_LOTE = 180;
    static final List<StatusAgendamento> STATUS_ATIVOS = List.of(StatusAgendamento.PENDENTE, StatusAgendamento.CONFIRMADO);

    private final InstituicaoServicoRepository ofertaRepository;
    private final ProfissionalRepository profissionalRepository;
    private final HorarioDisponivelRepository horarioRepository;
    private final ServicoHorarioRepository vagaRepository;
    private final AgendamentoRepository agendamentoRepository;
    private final AgendaMapper mapper;
    private final AcessoService acesso;

    /** Um horário calculado (ainda não gravado). */
    public record Slot(LocalDate data, LocalTime inicio, LocalTime fim) {
        boolean sobrepoe(LocalDate outraData, LocalTime outroInicio, LocalTime outroFim) {
            return data.equals(outraData) && inicio.isBefore(outroFim) && outroInicio.isBefore(fim);
        }
    }

    /**
     * Calcula os horários do lote (função pura, testada em AgendaServiceTest).
     * Ex.: 08:00 a 10:00 com 60 min → 08:00-09:00, 09:00-10:00, 10:00-11:00.
     */
    public static List<Slot> calcularSlots(GerarAgendaRequest req) {
        if (req.dataFim().isBefore(req.dataInicio())) {
            throw new RegraNegocioException("A data final deve ser igual ou posterior à data inicial.");
        }
        if (req.dataInicio().plusDays(MAXIMO_DIAS_POR_LOTE).isBefore(req.dataFim())) {
            throw new RegraNegocioException("O período máximo por lote é de " + MAXIMO_DIAS_POR_LOTE + " dias.");
        }
        if (req.horaUltimaConsulta().isBefore(req.horaPrimeiraConsulta())) {
            throw new RegraNegocioException("A última consulta deve começar depois da primeira.");
        }
        LocalTime limite = req.horaUltimaConsulta();
        if (limite.plusMinutes(req.duracaoMinutos()).isBefore(limite)) {
            throw new RegraNegocioException("A última consulta não pode terminar depois da meia-noite.");
        }
        List<Slot> slots = new ArrayList<>();
        for (LocalDate d = req.dataInicio(); !d.isAfter(req.dataFim()); d = d.plusDays(1)) {
            if (!req.diasSemana().contains(d.getDayOfWeek())) {
                continue;
            }
            for (LocalTime t = req.horaPrimeiraConsulta(); !t.isAfter(limite); t = t.plusMinutes(req.duracaoMinutos())) {
                slots.add(new Slot(d, t, t.plusMinutes(req.duracaoMinutos())));
                if (t.plusMinutes(req.duracaoMinutos()).isBefore(t)) {
                    break; // virou o dia
                }
            }
        }
        return slots;
    }

    @Transactional(readOnly = true)
    public PreviaAgendaResponse previa(GerarAgendaRequest req) {
        List<Slot> slots = validarLote(req);
        return new PreviaAgendaResponse(slots.size(), slots.stream()
                .map(s -> new SlotPreviewResponse(s.data(), s.inicio(), s.fim())).toList());
    }

    @Transactional
    public List<VagaResponse> gerar(GerarAgendaRequest req) {
        List<Slot> slots = validarLote(req);
        InstituicaoServico oferta = buscarOferta(req.idOferta());
        Profissional profissional = req.idProfissional() == null ? null : buscarProfissional(req.idProfissional());
        return criarVagas(oferta, profissional, slots).stream().map(mapper::toResponse).toList();
    }

    /** Grava as vagas reaproveitando os intervalos de tempo já existentes (HorarioDisponivel é genérico). */
    public List<ServicoHorario> criarVagas(InstituicaoServico oferta, Profissional profissional, List<Slot> slots) {
        Map<Slot, HorarioDisponivel> cache = new HashMap<>();
        List<ServicoHorario> vagas = new ArrayList<>();
        for (Slot s : slots) {
            HorarioDisponivel horario = cache.computeIfAbsent(s, k -> horarioRepository
                    .findByDataAndHoraInicioAndHoraFim(k.data(), k.inicio(), k.fim())
                    .orElseGet(() -> {
                        HorarioDisponivel h = new HorarioDisponivel();
                        h.setData(k.data());
                        h.setHoraInicio(k.inicio());
                        h.setHoraFim(k.fim());
                        return horarioRepository.save(h);
                    }));
            ServicoHorario vaga = new ServicoHorario();
            vaga.setInstituicaoServico(oferta);
            vaga.setHorario(horario);
            vaga.setProfissional(profissional);
            vaga.setStatus(StatusHorario.LIBERADO);
            vagas.add(vaga);
        }
        return vagaRepository.saveAll(vagas);
    }

    /** CDU06 passos 2 a 4: acesso, datas futuras e choque de horários (RN06.2). */
    private List<Slot> validarLote(GerarAgendaRequest req) {
        InstituicaoServico oferta = buscarOferta(req.idOferta());
        acesso.verificarAcessoInstituicao(oferta.getInstituicao().getId());
        if (req.dataInicio().isBefore(LocalDate.now())) {
            throw new RegraNegocioException("A agenda deve começar hoje ou numa data futura.");
        }
        List<Slot> slots = calcularSlots(req);
        if (slots.isEmpty()) {
            throw new RegraNegocioException("Nenhum horário gerado: confira os dias da semana e o período.");
        }
        List<ServicoHorario> existentes;
        if (req.idProfissional() != null) {
            Profissional profissional = buscarProfissional(req.idProfissional());
            if (!profissional.getInstituicaoServico().getId().equals(oferta.getId())) {
                throw new RegraNegocioException("O profissional não está vinculado a este serviço.");
            }
            existentes = vagaRepository.buscarPorProfissional(profissional.getId(), req.dataInicio(), req.dataFim());
        } else {
            existentes = vagaRepository.buscarSemProfissional(oferta.getId(), req.dataInicio(), req.dataFim());
        }
        boolean conflito = existentes.stream().anyMatch(v -> slots.stream().anyMatch(s ->
                s.sobrepoe(v.getHorario().getData(), v.getHorario().getHoraInicio(), v.getHorario().getHoraFim())));
        if (conflito) {
            throw new ConflitoException("Já existem horários cadastrados para este profissional no intervalo informado.");
        }
        return slots;
    }

    @Transactional(readOnly = true)
    public List<VagaResponse> listar(Long idOferta, LocalDate de, LocalDate ate, StatusHorario status) {
        InstituicaoServico oferta = buscarOferta(idOferta);
        acesso.verificarAcessoInstituicao(oferta.getInstituicao().getId());
        LocalDate inicio = de != null ? de : LocalDate.now();
        LocalDate fim = ate != null ? ate : inicio.plusDays(30);
        return vagaRepository.buscarPorOferta(idOferta, inicio, fim, status, null).stream()
                .map(mapper::toResponse).toList();
    }

    @Transactional
    public VagaResponse bloquear(Long idVaga) {
        ServicoHorario vaga = buscarVagaComAcesso(idVaga);
        if (vaga.getStatus() == StatusHorario.RESERVADO) {
            throw new RegraNegocioException("A vaga possui agendamento ativo. Cancele o agendamento antes de bloquear.");
        }
        vaga.setStatus(StatusHorario.BLOQUEADO);
        return mapper.toResponse(vaga);
    }

    @Transactional
    public VagaResponse liberar(Long idVaga) {
        ServicoHorario vaga = buscarVagaComAcesso(idVaga);
        if (vaga.getStatus() != StatusHorario.BLOQUEADO) {
            throw new RegraNegocioException("Somente vagas bloqueadas podem ser liberadas.");
        }
        vaga.setStatus(StatusHorario.LIBERADO);
        return mapper.toResponse(vaga);
    }

    /** RN06.3: só exclui vagas sem consulta agendada ativa. */
    @Transactional
    public void excluir(Long idVaga) {
        ServicoHorario vaga = buscarVagaComAcesso(idVaga);
        if (agendamentoRepository.existsByServicoHorarioIdAndStatusIn(idVaga, STATUS_ATIVOS)) {
            throw new RegraNegocioException("A vaga possui agendamento ativo e não pode ser excluída.");
        }
        if (agendamentoRepository.existsByServicoHorarioIdAndStatusIn(idVaga, List.of(StatusAgendamento.values()))) {
            // Mantém o histórico: vagas com agendamentos antigos são apenas bloqueadas
            vaga.setStatus(StatusHorario.BLOQUEADO);
            return;
        }
        vagaRepository.delete(vaga);
    }

    private ServicoHorario buscarVagaComAcesso(Long idVaga) {
        ServicoHorario vaga = vagaRepository.findComDetalhesById(idVaga)
                .orElseThrow(() -> RecursoNaoEncontradoException.de("Vaga", idVaga));
        acesso.verificarAcessoInstituicao(vaga.getInstituicaoServico().getInstituicao().getId());
        return vaga;
    }

    private InstituicaoServico buscarOferta(Long idOferta) {
        return ofertaRepository.findComDetalhesById(idOferta)
                .orElseThrow(() -> RecursoNaoEncontradoException.de("Oferta de serviço", idOferta));
    }

    private Profissional buscarProfissional(Long id) {
        return profissionalRepository.findComDetalhesById(id)
                .orElseThrow(() -> RecursoNaoEncontradoException.de("Profissional", id));
    }
}
