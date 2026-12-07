package br.unit.locus.service;

import br.unit.locus.dto.agendamento.AgendamentoResponse;
import br.unit.locus.dto.agendamento.SolicitarAgendamentoRequest;
import br.unit.locus.dto.comum.PaginaResponse;
import br.unit.locus.exception.AcessoNegadoException;
import br.unit.locus.exception.RecursoNaoEncontradoException;
import br.unit.locus.exception.RegraNegocioException;
import br.unit.locus.mapper.AgendamentoMapper;
import br.unit.locus.model.Agendamento;
import br.unit.locus.model.ServicoHorario;
import br.unit.locus.model.Usuario;
import br.unit.locus.model.enums.Perfil;
import br.unit.locus.model.enums.StatusAgendamento;
import br.unit.locus.model.enums.StatusHorario;
import br.unit.locus.repository.AgendamentoRepository;
import br.unit.locus.repository.ProfissionalRepository;
import br.unit.locus.repository.ServicoHorarioRepository;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

/**
 * Ciclo de vida do agendamento (fluxo com aprovação do gestor):
 *   PENDENTE → CONFIRMADO → COMPARECEU / NAO_COMPARECEU
 *   PENDENTE → RECUSADO;  PENDENTE/CONFIRMADO → CANCELADO
 * CDU04, CDU05, CDU07, CDU08 · RF03, RF07, RF10.
 */
@Service
@RequiredArgsConstructor
public class AgendamentoService {

    private static final DateTimeFormatter FORMATO = DateTimeFormatter.ofPattern("dd/MM/yyyy 'às' HH:mm");

    private final AgendamentoRepository agendamentoRepository;
    private final ServicoHorarioRepository vagaRepository;
    private final ProfissionalRepository profissionalRepository;
    private final AgendamentoMapper mapper;
    private final AcessoService acesso;
    private final ApplicationEventPublisher eventos;

    // ======================= Paciente =======================

    /** CDU04: reserva a vaga (LIBERADO → RESERVADO) e cria o agendamento PENDENTE. */
    @Transactional
    public AgendamentoResponse solicitar(SolicitarAgendamentoRequest req) {
        Usuario usuario = acesso.usuarioLogado();
        ServicoHorario vaga = vagaRepository.findComDetalhesById(req.idVaga())
                .orElseThrow(() -> RecursoNaoEncontradoException.de("Vaga", req.idVaga()));
        reservar(vaga);
        Agendamento agendamento = new Agendamento();
        agendamento.setUsuario(usuario);
        agendamento.setServicoHorario(vaga);
        agendamento.setObservacoes(req.observacoes());
        agendamento.setStatus(StatusAgendamento.PENDENTE);
        return mapper.toResponse(agendamentoRepository.save(agendamento));
    }

    @Transactional(readOnly = true)
    public PaginaResponse<AgendamentoResponse> meus(StatusAgendamento status, Pageable pageable) {
        Long idUsuario = acesso.usuarioLogado().getId();
        Specification<Agendamento> filtro = (root, q, cb) -> {
            List<Predicate> regras = new ArrayList<>();
            regras.add(cb.equal(root.get("usuario").get("id"), idUsuario));
            if (status != null) {
                regras.add(cb.equal(root.get("status"), status));
            }
            return cb.and(regras.toArray(Predicate[]::new));
        };
        return PaginaResponse.de(agendamentoRepository.findAll(filtro, pageable), mapper::toResponse);
    }

    @Transactional(readOnly = true)
    public AgendamentoResponse detalhar(Long id) {
        Agendamento agendamento = buscar(id);
        if (!ehDono(agendamento)) {
            verificarEquipe(agendamento);
        }
        return mapper.toResponse(agendamento);
    }

    /** CDU05 / RF10: cancela e libera a vaga. Paciente (dono) ou gestor. Somente consultas futuras. */
    @Transactional
    public AgendamentoResponse cancelar(Long id, String motivo) {
        Agendamento agendamento = buscar(id);
        boolean dono = ehDono(agendamento);
        if (!dono) {
            verificarGestao(agendamento);
        }
        exigirStatus(agendamento, StatusAgendamento.PENDENTE, StatusAgendamento.CONFIRMADO);
        if (!inicioDe(agendamento).isAfter(LocalDateTime.now())) {
            throw new RegraNegocioException("Agendamentos passados não podem ser cancelados online.");
        }
        agendamento.setStatus(StatusAgendamento.CANCELADO);
        agendamento.setMotivo(motivo);
        agendamento.getServicoHorario().setStatus(StatusHorario.LIBERADO);
        if (!dono) {
            notificarPaciente(agendamento, "Agendamento cancelado",
                    "Seu agendamento de %s em %s foi cancelado pela clínica.%s",
                    motivo == null ? "" : "\nMotivo: " + motivo);
        }
        return mapper.toResponse(agendamento);
    }

    /** Botão "Reagendar" do protótipo: troca a vaga mantendo o histórico (o antigo vira CANCELADO). */
    @Transactional
    public AgendamentoResponse reagendar(Long id, Long idNovaVaga) {
        Agendamento antigo = buscar(id);
        if (!ehDono(antigo)) {
            throw new AcessoNegadoException("Somente o próprio paciente pode reagendar.");
        }
        exigirStatus(antigo, StatusAgendamento.PENDENTE, StatusAgendamento.CONFIRMADO);
        if (!inicioDe(antigo).isAfter(LocalDateTime.now())) {
            throw new RegraNegocioException("Agendamentos passados não podem ser reagendados.");
        }
        ServicoHorario novaVaga = vagaRepository.findComDetalhesById(idNovaVaga)
                .orElseThrow(() -> RecursoNaoEncontradoException.de("Vaga", idNovaVaga));
        if (!novaVaga.getInstituicaoServico().getId().equals(antigo.getServicoHorario().getInstituicaoServico().getId())) {
            throw new RegraNegocioException("A nova vaga deve ser do mesmo serviço.");
        }
        reservar(novaVaga);
        antigo.setStatus(StatusAgendamento.CANCELADO);
        antigo.setMotivo("Reagendado pelo paciente.");
        antigo.getServicoHorario().setStatus(StatusHorario.LIBERADO);

        Agendamento novo = new Agendamento();
        novo.setUsuario(antigo.getUsuario());
        novo.setServicoHorario(novaVaga);
        novo.setObservacoes(antigo.getObservacoes());
        novo.setStatus(StatusAgendamento.PENDENTE);
        return mapper.toResponse(agendamentoRepository.save(novo));
    }

    // ======================= Gestor / Profissional =======================

    /**
     * Painel de agendamentos (CDU07, RF07). Por padrão, o dia de hoje.
     * GESTOR vê a sua instituição; PROFISSIONAL vê apenas os próprios atendimentos; ADMIN vê tudo.
     */
    @Transactional(readOnly = true)
    public PaginaResponse<AgendamentoResponse> painel(LocalDate de, LocalDate ate, Long idOferta, Long idProfissional,
                                                      StatusAgendamento status, Pageable pageable) {
        LocalDate inicio = de != null ? de : LocalDate.now();
        LocalDate fim = ate != null ? ate : inicio;
        Long instituicao;
        Long profissionalFixo = null;
        if (acesso.isAdmin()) {
            instituicao = null;
        } else if (acesso.usuarioLogado().getPerfil() == Perfil.PROFISSIONAL) {
            instituicao = null;
            profissionalFixo = profissionalRepository.findByUsuarioId(acesso.usuarioLogado().getId())
                    .orElseThrow(() -> new AcessoNegadoException("Seu usuário não está vinculado a um profissional."))
                    .getId();
        } else {
            instituicao = acesso.instituicaoDoGestor();
        }
        Long profissionalFiltro = profissionalFixo != null ? profissionalFixo : idProfissional;

        Specification<Agendamento> filtro = (root, q, cb) -> {
            Join<Object, Object> vaga = root.join("servicoHorario");
            Join<Object, Object> horario = vaga.join("horario");
            Join<Object, Object> oferta = vaga.join("instituicaoServico");
            List<Predicate> regras = new ArrayList<>();
            regras.add(cb.between(horario.get("data"), inicio, fim));
            if (instituicao != null) {
                regras.add(cb.equal(oferta.get("instituicao").get("id"), instituicao));
            }
            if (idOferta != null) {
                regras.add(cb.equal(oferta.get("id"), idOferta));
            }
            if (profissionalFiltro != null) {
                regras.add(cb.equal(vaga.get("profissional").get("id"), profissionalFiltro));
            }
            if (status != null) {
                regras.add(cb.equal(root.get("status"), status));
            }
            if (q != null && q.getResultType() != Long.class && q.getResultType() != long.class) {
                q.orderBy(cb.asc(horario.get("data")), cb.asc(horario.get("horaInicio")));
            }
            return cb.and(regras.toArray(Predicate[]::new));
        };
        Page<Agendamento> pagina = agendamentoRepository.findAll(filtro, pageable);
        return PaginaResponse.de(pagina, mapper::toResponse);
    }

    /** Fluxo do funcionário: aprova a solicitação (PENDENTE → CONFIRMADO). */
    @Transactional
    public AgendamentoResponse confirmar(Long id) {
        Agendamento agendamento = buscar(id);
        verificarGestao(agendamento);
        exigirStatus(agendamento, StatusAgendamento.PENDENTE);
        agendamento.setStatus(StatusAgendamento.CONFIRMADO);
        notificarPaciente(agendamento, "Agendamento confirmado",
                "Seu agendamento de %s em %s foi CONFIRMADO.%s", "\nLeve um documento de identidade.");
        return mapper.toResponse(agendamento);
    }

    /** Fluxo do funcionário: recusa com motivo e libera a vaga. */
    @Transactional
    public AgendamentoResponse recusar(Long id, String motivo) {
        Agendamento agendamento = buscar(id);
        verificarGestao(agendamento);
        exigirStatus(agendamento, StatusAgendamento.PENDENTE);
        agendamento.setStatus(StatusAgendamento.RECUSADO);
        agendamento.setMotivo(motivo);
        agendamento.getServicoHorario().setStatus(StatusHorario.LIBERADO);
        notificarPaciente(agendamento, "Agendamento não aprovado",
                "Sua solicitação de %s em %s não foi aprovada.%s", "\nMotivo: " + motivo
                        + "\nVocê pode escolher outro horário na plataforma.");
        return mapper.toResponse(agendamento);
    }

    /** CDU08: registra comparecimento ou falta (no dia da consulta ou depois). */
    @Transactional
    public AgendamentoResponse registrarComparecimento(Long id, boolean compareceu) {
        Agendamento agendamento = buscar(id);
        verificarEquipe(agendamento);
        exigirStatus(agendamento, StatusAgendamento.CONFIRMADO);
        if (agendamento.getServicoHorario().getHorario().getData().isAfter(LocalDate.now())) {
            throw new RegraNegocioException("O comparecimento só pode ser registrado a partir do dia da consulta.");
        }
        agendamento.setStatus(compareceu ? StatusAgendamento.COMPARECEU : StatusAgendamento.NAO_COMPARECEU);
        return mapper.toResponse(agendamento);
    }

    // ======================= Regras internas =======================

    /** Só reserva vagas liberadas, futuras e de serviços ativos. O @Version impede reserva dupla simultânea. */
    void reservar(ServicoHorario vaga) {
        if (vaga.getStatus() != StatusHorario.LIBERADO) {
            throw new RegraNegocioException("O horário selecionado não está mais disponível. Por favor, escolha outro horário.");
        }
        if (!ServicoService.inicioDa(vaga).isAfter(LocalDateTime.now())) {
            throw new RegraNegocioException("Não é possível agendar um horário que já passou.");
        }
        if (!vaga.getInstituicaoServico().isAtivo() || !vaga.getInstituicaoServico().getServico().isAtivo()) {
            throw new RegraNegocioException("Serviço temporariamente indisponível.");
        }
        vaga.setStatus(StatusHorario.RESERVADO);
        vagaRepository.saveAndFlush(vaga); // força a checagem de versão agora (conflito → HTTP 409)
    }

    private Agendamento buscar(Long id) {
        return agendamentoRepository.findComDetalhesById(id)
                .orElseThrow(() -> RecursoNaoEncontradoException.de("Agendamento", id));
    }

    private boolean ehDono(Agendamento agendamento) {
        return agendamento.getUsuario().getId().equals(acesso.usuarioLogado().getId());
    }

    /** Gestor da instituição ou ADMIN. */
    private void verificarGestao(Agendamento agendamento) {
        Perfil perfil = acesso.usuarioLogado().getPerfil();
        if (perfil != Perfil.GESTOR && perfil != Perfil.ADMIN) {
            throw new AcessoNegadoException("Operação permitida apenas para a gestão da clínica.");
        }
        acesso.verificarAcessoInstituicao(instituicaoDe(agendamento));
    }

    /** Gestão ou o profissional responsável pelo atendimento. */
    private void verificarEquipe(Agendamento agendamento) {
        Usuario usuario = acesso.usuarioLogado();
        if (usuario.getPerfil() == Perfil.PROFISSIONAL) {
            var profissional = agendamento.getServicoHorario().getProfissional();
            if (profissional == null || profissional.getUsuario() == null
                    || !profissional.getUsuario().getId().equals(usuario.getId())) {
                throw new AcessoNegadoException("Este atendimento não é seu.");
            }
            return;
        }
        verificarGestao(agendamento);
    }

    private void exigirStatus(Agendamento agendamento, StatusAgendamento... permitidos) {
        for (StatusAgendamento s : permitidos) {
            if (agendamento.getStatus() == s) {
                return;
            }
        }
        throw new RegraNegocioException("Operação não permitida para agendamentos com status " + agendamento.getStatus() + ".");
    }

    private static Long instituicaoDe(Agendamento a) {
        return a.getServicoHorario().getInstituicaoServico().getInstituicao().getId();
    }

    private static LocalDateTime inicioDe(Agendamento a) {
        return ServicoService.inicioDa(a.getServicoHorario());
    }

    private void notificarPaciente(Agendamento a, String assunto, String modelo, String complemento) {
        String servico = a.getServicoHorario().getInstituicaoServico().getServico().getNome();
        String quando = inicioDe(a).format(FORMATO);
        eventos.publishEvent(new EmailEvento(a.getUsuario().getEmail(), assunto,
                "Olá, " + a.getUsuario().getNome() + "!\n\n" + modelo.formatted(servico, quando, complemento)));
    }
}
