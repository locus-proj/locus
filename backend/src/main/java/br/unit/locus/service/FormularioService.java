package br.unit.locus.service;

import br.unit.locus.dto.comum.PaginaResponse;
import br.unit.locus.dto.formulario.FormularioRequest;
import br.unit.locus.dto.formulario.FormularioResponse;
import br.unit.locus.exception.AcessoNegadoException;
import br.unit.locus.exception.RecursoNaoEncontradoException;
import br.unit.locus.exception.RegraNegocioException;
import br.unit.locus.model.FormularioAtualizacao;
import br.unit.locus.model.InstituicaoServico;
import br.unit.locus.model.Servico;
import br.unit.locus.model.Usuario;
import br.unit.locus.model.enums.CategoriaServico;
import br.unit.locus.model.enums.Perfil;
import br.unit.locus.model.enums.StatusFormulario;
import br.unit.locus.model.enums.TipoCusto;
import br.unit.locus.model.enums.TipoSolicitacao;
import br.unit.locus.repository.FormularioAtualizacaoRepository;
import br.unit.locus.repository.InstituicaoServicoRepository;
import br.unit.locus.repository.ServicoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Formulário de atualização (gestor, CDU09/RF05) e moderação (admin, CDU10/RF08).
 * As alterações só entram no catálogo público depois de aprovadas (RN05.2).
 */
@Service
@RequiredArgsConstructor
public class FormularioService {

    private static final TypeReference<Map<String, Object>> TIPO_MAPA = new TypeReference<>() { };

    private final FormularioAtualizacaoRepository formularioRepository;
    private final InstituicaoServicoRepository ofertaRepository;
    private final ServicoRepository servicoRepository;
    private final AcessoService acesso;
    private final JsonMapper jsonMapper;
    private final ApplicationEventPublisher eventos;

    // ======================= Gestor =======================

    @Transactional
    public FormularioResponse enviar(FormularioRequest req) {
        Usuario gestor = acesso.usuarioLogado();
        if (gestor.getPerfil() != Perfil.GESTOR || gestor.getInstituicao() == null) {
            throw new AcessoNegadoException("Somente gestores vinculados a uma instituição enviam formulários.");
        }
        if (req.tipoSolicitacao() == TipoSolicitacao.NOVO_SERVICO) {
            if (req.nome() == null || req.nome().isBlank() || req.categoria() == null || req.tipoCusto() == null) {
                throw new RegraNegocioException("Para novo serviço, informe nome, categoria e tipo de custo.");
            }
        } else {
            if (req.idOferta() == null) {
                throw new RegraNegocioException("Informe o serviço (idOferta) que será alterado.");
            }
            InstituicaoServico oferta = buscarOferta(req.idOferta());
            if (!oferta.getInstituicao().getId().equals(gestor.getInstituicao().getId())) {
                throw new AcessoNegadoException("Você só pode solicitar alterações de serviços da sua instituição.");
            }
        }
        if (req.tipoCusto() != null) {
            CatalogoAdminService.validarCusto(req.tipoCusto(), req.valor());
        }
        Map<String, Object> dados = jsonMapper.convertValue(req, TIPO_MAPA);
        dados.values().removeIf(v -> v == null);
        dados.remove("tipoSolicitacao");
        if (dados.size() <= (dados.containsKey("idOferta") ? 1 : 0) + (dados.containsKey("justificativa") ? 1 : 0)) {
            throw new RegraNegocioException("Informe ao menos um campo a ser alterado.");
        }

        FormularioAtualizacao formulario = new FormularioAtualizacao();
        formulario.setInstituicao(gestor.getInstituicao());
        formulario.setAutor(gestor);
        formulario.setTipoSolicitacao(req.tipoSolicitacao());
        formulario.setDadosEnviados(jsonMapper.writeValueAsString(dados));
        formulario.setStatus(StatusFormulario.PENDENTE);
        return toResponse(formularioRepository.save(formulario));
    }

    @Transactional(readOnly = true)
    public PaginaResponse<FormularioResponse> meus(Pageable pageable) {
        Long id = acesso.usuarioLogado().getId();
        return PaginaResponse.de(formularioRepository.findByAutorId(id, pageable), this::toResponse);
    }

    // ======================= Administrador =======================

    @Transactional(readOnly = true)
    public PaginaResponse<FormularioResponse> listar(StatusFormulario status, Pageable pageable) {
        var pagina = status == null ? formularioRepository.findAllBy(pageable)
                : formularioRepository.findByStatus(status, pageable);
        return PaginaResponse.de(pagina, this::toResponse);
    }

    @Transactional(readOnly = true)
    public FormularioResponse detalhar(Long id) {
        FormularioAtualizacao f = buscar(id);
        if (!acesso.isAdmin() && !f.getAutor().getId().equals(acesso.usuarioLogado().getId())) {
            throw new AcessoNegadoException("Você não tem acesso a este formulário.");
        }
        return toResponse(f);
    }

    /** "Aprovar e publicar": aplica as alterações no catálogo (RN08.1). */
    @Transactional
    public FormularioResponse aprovar(Long id, String mensagem) {
        FormularioAtualizacao f = buscarPendente(id);
        Map<String, Object> dados = ler(f);
        if (f.getTipoSolicitacao() == TipoSolicitacao.NOVO_SERVICO) {
            criarNovaOferta(f, dados);
        } else {
            aplicarNaOferta(buscarOferta(numero(dados.get("idOferta"))), dados);
        }
        f.setStatus(StatusFormulario.APROVADO);
        f.setMensagemModeracao(mensagem);
        notificarAutor(f, "aprovada e publicada", mensagem);
        return toResponse(f);
    }

    /** RN08.2: rejeição exige motivo, que fica gravado e é enviado ao gestor. */
    @Transactional
    public FormularioResponse rejeitar(Long id, String mensagem) {
        return decidir(id, StatusFormulario.REJEITADO, mensagem, "rejeitada");
    }

    @Transactional
    public FormularioResponse solicitarAjuste(Long id, String mensagem) {
        return decidir(id, StatusFormulario.AJUSTE_SOLICITADO, mensagem, "devolvida para ajustes");
    }

    private FormularioResponse decidir(Long id, StatusFormulario status, String mensagem, String descricao) {
        if (mensagem == null || mensagem.isBlank()) {
            throw new RegraNegocioException("A mensagem para o responsável é obrigatória.");
        }
        FormularioAtualizacao f = buscarPendente(id);
        f.setStatus(status);
        f.setMensagemModeracao(mensagem);
        notificarAutor(f, descricao, mensagem);
        return toResponse(f);
    }

    // ======================= Aplicação das alterações =======================

    private void aplicarNaOferta(InstituicaoServico oferta, Map<String, Object> dados) {
        if (dados.containsKey("descricao")) {
            oferta.getServico().setDescricao((String) dados.get("descricao"));
        }
        if (dados.containsKey("publicoAtendido")) {
            oferta.setPublicoAtendido((String) dados.get("publicoAtendido"));
        }
        if (dados.containsKey("formaContato")) {
            oferta.setFormaContato((String) dados.get("formaContato"));
        }
        if (dados.containsKey("tipoCusto")) {
            oferta.setTipoCusto(TipoCusto.valueOf((String) dados.get("tipoCusto")));
            if (oferta.getTipoCusto() == TipoCusto.GRATUITO) {
                oferta.setValor(null);
            }
        }
        if (dados.containsKey("valor")) {
            oferta.setValor(new BigDecimal(String.valueOf(dados.get("valor"))));
        }
        CatalogoAdminService.validarCusto(oferta.getTipoCusto(), oferta.getValor());
    }

    private void criarNovaOferta(FormularioAtualizacao f, Map<String, Object> dados) {
        String nome = (String) dados.get("nome");
        Servico servico = servicoRepository.findByNomeIgnoreCase(nome).orElseGet(() -> {
            Servico novo = new Servico();
            novo.setNome(nome);
            novo.setCategoria(CategoriaServico.valueOf((String) dados.get("categoria")));
            novo.setDescricao((String) dados.get("descricao"));
            return servicoRepository.save(novo);
        });
        if (ofertaRepository.existsByInstituicaoIdAndServicoId(f.getInstituicao().getId(), servico.getId())) {
            throw new RegraNegocioException("Este serviço já existe nesta instituição.");
        }
        InstituicaoServico oferta = new InstituicaoServico();
        oferta.setInstituicao(f.getInstituicao());
        oferta.setServico(servico);
        oferta.setTipoCusto(TipoCusto.valueOf((String) dados.get("tipoCusto")));
        aplicarNaOferta(oferta, dados);
        ofertaRepository.save(oferta);
    }

    // ======================= Apoio =======================

    private FormularioResponse toResponse(FormularioAtualizacao f) {
        Map<String, Object> propostos = ler(f);
        Map<String, Object> atuais = null;
        if (f.getTipoSolicitacao() != TipoSolicitacao.NOVO_SERVICO && propostos.get("idOferta") != null) {
            atuais = ofertaRepository.findComDetalhesById(numero(propostos.get("idOferta")))
                    .map(this::dadosAtuais).orElse(null);
        }
        return new FormularioResponse(f.getId(), f.getTipoSolicitacao(), f.getStatus(),
                f.getInstituicao().getNome(), f.getAutor().getNome(), f.getDataEnvio(),
                f.getMensagemModeracao(), propostos, atuais);
    }

    /** Dados publicados hoje, para a comparação "Publicado x Proposto" da tela de moderação. */
    private Map<String, Object> dadosAtuais(InstituicaoServico o) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("idOferta", o.getId());
        m.put("nome", o.getServico().getNome());
        m.put("categoria", o.getServico().getCategoria());
        m.put("descricao", o.getServico().getDescricao());
        m.put("publicoAtendido", o.getPublicoAtendido());
        m.put("tipoCusto", o.getTipoCusto());
        m.put("valor", o.getValor());
        m.put("formaContato", o.getFormaContato());
        return m;
    }

    private Map<String, Object> ler(FormularioAtualizacao f) {
        return jsonMapper.readValue(f.getDadosEnviados(), TIPO_MAPA);
    }

    private FormularioAtualizacao buscar(Long id) {
        return formularioRepository.findComDetalhesById(id)
                .orElseThrow(() -> RecursoNaoEncontradoException.de("Formulário", id));
    }

    private FormularioAtualizacao buscarPendente(Long id) {
        FormularioAtualizacao f = buscar(id);
        if (f.getStatus() != StatusFormulario.PENDENTE) {
            throw new RegraNegocioException("Este formulário já foi moderado (status " + f.getStatus() + ").");
        }
        return f;
    }

    private InstituicaoServico buscarOferta(Long id) {
        return ofertaRepository.findComDetalhesById(id)
                .orElseThrow(() -> RecursoNaoEncontradoException.de("Oferta de serviço", id));
    }

    private static Long numero(Object valor) {
        return valor == null ? null : Long.valueOf(String.valueOf(valor));
    }

    private void notificarAutor(FormularioAtualizacao f, String resultado, String mensagem) {
        eventos.publishEvent(new EmailEvento(f.getAutor().getEmail(), "Solicitação " + resultado,
                "Olá, " + f.getAutor().getNome() + "!\n\nSua solicitação nº " + f.getId() + " foi " + resultado + "."
                        + (mensagem == null || mensagem.isBlank() ? "" : "\nMensagem da moderação: " + mensagem)));
    }
}
