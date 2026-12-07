package br.unit.locus.service;

import br.unit.locus.dto.agenda.VagaResponse;
import br.unit.locus.dto.catalogo.OfertaDetalheResponse;
import br.unit.locus.dto.catalogo.OfertaResumoResponse;
import br.unit.locus.dto.comum.PaginaResponse;
import br.unit.locus.dto.profissional.ProfissionalResponse;
import br.unit.locus.exception.RecursoNaoEncontradoException;
import br.unit.locus.exception.RegraNegocioException;
import br.unit.locus.mapper.AgendaMapper;
import br.unit.locus.mapper.CatalogoMapper;
import br.unit.locus.mapper.ProfissionalMapper;
import br.unit.locus.model.InstituicaoServico;
import br.unit.locus.model.ServicoHorario;
import br.unit.locus.model.enums.CategoriaServico;
import br.unit.locus.model.enums.StatusHorario;
import br.unit.locus.model.enums.TipoCusto;
import br.unit.locus.repository.InstituicaoServicoRepository;
import br.unit.locus.repository.ProfissionalRepository;
import br.unit.locus.repository.ServicoHorarioRepository;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * Catálogo público das clínicas-escola (sem login):
 * filtros por categoria e custo (RF01), ficha do serviço (RF02) e horários livres para agendar.
 */
@Service
@RequiredArgsConstructor
public class ServicoService {

    private static final int JANELA_PADRAO_DIAS = 30;
    private static final int JANELA_MAXIMA_DIAS = 90;

    private final InstituicaoServicoRepository ofertaRepository;
    private final ProfissionalRepository profissionalRepository;
    private final ServicoHorarioRepository vagaRepository;
    private final CatalogoMapper catalogoMapper;
    private final ProfissionalMapper profissionalMapper;
    private final AgendaMapper agendaMapper;

    /** Filtros combináveis (RN01.1). Sem filtros, devolve todo o catálogo ativo. */
    @Transactional(readOnly = true)
    public PaginaResponse<OfertaResumoResponse> listar(List<CategoriaServico> categorias, List<TipoCusto> custos,
                                                       String busca, Pageable pageable) {
        Specification<InstituicaoServico> filtro = (root, query, cb) -> {
            Join<Object, Object> servico = root.join("servico");
            List<Predicate> regras = new ArrayList<>();
            regras.add(cb.isTrue(root.get("ativo")));
            regras.add(cb.isTrue(servico.get("ativo")));
            if (categorias != null && !categorias.isEmpty()) {
                regras.add(servico.get("categoria").in(categorias));            // RN01.2
            }
            if (custos != null && !custos.isEmpty()) {
                regras.add(root.get("tipoCusto").in(custos));                   // RN01.3
            }
            if (busca != null && !busca.isBlank()) {
                regras.add(cb.like(cb.lower(servico.get("nome")),
                        "%" + busca.trim().toLowerCase(Locale.ROOT) + "%"));
            }
            return cb.and(regras.toArray(Predicate[]::new));
        };
        return PaginaResponse.de(ofertaRepository.findAll(filtro, pageable), catalogoMapper::toResumo);
    }

    @Transactional(readOnly = true)
    public OfertaDetalheResponse detalhar(Long idOferta) {
        return catalogoMapper.toDetalhe(buscarOfertaAtiva(idOferta));
    }

    @Transactional(readOnly = true)
    public List<ProfissionalResponse> profissionais(Long idOferta) {
        buscarOfertaAtiva(idOferta);
        return profissionalRepository.findByInstituicaoServicoIdOrderByNome(idOferta).stream()
                .map(profissionalMapper::toResponse).toList();
    }

    /** Vagas LIBERADAS e futuras de um serviço: alimenta o calendário da tela de agendamento. */
    @Transactional(readOnly = true)
    public List<VagaResponse> vagasDisponiveis(Long idOferta, LocalDate de, LocalDate ate, Long idProfissional) {
        buscarOfertaAtiva(idOferta);
        LocalDate hoje = LocalDate.now();
        LocalDate inicio = (de == null || de.isBefore(hoje)) ? hoje : de;
        LocalDate fim = ate != null ? ate : inicio.plusDays(JANELA_PADRAO_DIAS);
        if (fim.isBefore(inicio)) {
            throw new RegraNegocioException("A data final deve ser igual ou posterior à data inicial.");
        }
        if (fim.isAfter(inicio.plusDays(JANELA_MAXIMA_DIAS))) {
            fim = inicio.plusDays(JANELA_MAXIMA_DIAS);
        }
        LocalDateTime agora = LocalDateTime.now();
        return vagaRepository.buscarPorOferta(idOferta, inicio, fim, StatusHorario.LIBERADO, idProfissional).stream()
                .filter(v -> inicioDa(v).isAfter(agora))
                .map(agendaMapper::toResponse)
                .toList();
    }

    /** Serviço desativado: CDU02, fluxo 2.1. */
    private InstituicaoServico buscarOfertaAtiva(Long idOferta) {
        InstituicaoServico oferta = ofertaRepository.findComDetalhesById(idOferta)
                .orElseThrow(() -> RecursoNaoEncontradoException.de("Serviço", idOferta));
        if (!oferta.isAtivo() || !oferta.getServico().isAtivo()) {
            throw new RecursoNaoEncontradoException("Serviço temporariamente indisponível.");
        }
        return oferta;
    }

    static LocalDateTime inicioDa(ServicoHorario vaga) {
        return LocalDateTime.of(vaga.getHorario().getData(), vaga.getHorario().getHoraInicio());
    }
}
