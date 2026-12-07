package br.unit.locus.service;

import br.unit.locus.dto.catalogo.InstituicaoRequest;
import br.unit.locus.dto.catalogo.InstituicaoResponse;
import br.unit.locus.dto.catalogo.OfertaDetalheResponse;
import br.unit.locus.dto.catalogo.OfertaRequest;
import br.unit.locus.dto.catalogo.ServicoRequest;
import br.unit.locus.dto.catalogo.ServicoResponse;
import br.unit.locus.exception.ConflitoException;
import br.unit.locus.exception.RecursoNaoEncontradoException;
import br.unit.locus.exception.RegraNegocioException;
import br.unit.locus.mapper.CatalogoMapper;
import br.unit.locus.model.Instituicao;
import br.unit.locus.model.InstituicaoServico;
import br.unit.locus.model.Servico;
import br.unit.locus.model.enums.TipoCusto;
import br.unit.locus.repository.InstituicaoRepository;
import br.unit.locus.repository.InstituicaoServicoRepository;
import br.unit.locus.repository.ServicoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

/** Gestão do catálogo pelo ADMIN: instituições, serviços globais e ofertas (CDU11, RF09). */
@Service
@RequiredArgsConstructor
public class CatalogoAdminService {

    private final InstituicaoRepository instituicaoRepository;
    private final ServicoRepository servicoRepository;
    private final InstituicaoServicoRepository ofertaRepository;
    private final CatalogoMapper mapper;

    // ---------------- Instituições ----------------

    @Transactional(readOnly = true)
    public List<InstituicaoResponse> listarInstituicoes() {
        return instituicaoRepository.findAll(Sort.by("nome")).stream().map(mapper::toResponse).toList();
    }

    @Transactional
    public InstituicaoResponse criarInstituicao(InstituicaoRequest req) {
        Instituicao instituicao = new Instituicao();
        preencher(instituicao, req);
        return mapper.toResponse(instituicaoRepository.save(instituicao));
    }

    @Transactional
    public InstituicaoResponse atualizarInstituicao(Long id, InstituicaoRequest req) {
        Instituicao instituicao = instituicaoRepository.findById(id)
                .orElseThrow(() -> RecursoNaoEncontradoException.de("Instituição", id));
        preencher(instituicao, req);
        return mapper.toResponse(instituicao);
    }

    private void preencher(Instituicao i, InstituicaoRequest req) {
        i.setNome(req.nome().trim());
        i.setEndereco(req.endereco().trim());
        i.setTelefone(req.telefone());
        i.setEmail(req.email());
        i.setSite(req.site());
    }

    // ---------------- Serviços (catálogo global) ----------------

    @Transactional(readOnly = true)
    public List<ServicoResponse> listarServicos() {
        return servicoRepository.findAll(Sort.by("nome")).stream().map(mapper::toResponse).toList();
    }

    @Transactional
    public ServicoResponse criarServico(ServicoRequest req) {
        servicoRepository.findByNomeIgnoreCase(req.nome().trim()).ifPresent(s -> {
            throw new ConflitoException("Já existe um serviço com este nome.");
        });
        Servico servico = new Servico();
        preencher(servico, req);
        return mapper.toResponse(servicoRepository.save(servico));
    }

    /** Inativar (ativo=false) esconde o serviço da busca pública e preserva o histórico (RN09.1, RN09.2). */
    @Transactional
    public ServicoResponse atualizarServico(Long id, ServicoRequest req) {
        Servico servico = servicoRepository.findById(id)
                .orElseThrow(() -> RecursoNaoEncontradoException.de("Serviço", id));
        preencher(servico, req);
        return mapper.toResponse(servico);
    }

    private void preencher(Servico s, ServicoRequest req) {
        s.setNome(req.nome().trim());
        s.setCategoria(req.categoria());
        s.setDescricao(req.descricao());
        if (req.ativo() != null) {
            s.setAtivo(req.ativo());
        }
    }

    // ---------------- Ofertas (instituição + serviço) ----------------

    @Transactional
    public OfertaDetalheResponse criarOferta(OfertaRequest req) {
        if (ofertaRepository.existsByInstituicaoIdAndServicoId(req.idInstituicao(), req.idServico())) {
            throw new ConflitoException("Este serviço já está vinculado a esta instituição.");
        }
        InstituicaoServico oferta = new InstituicaoServico();
        oferta.setInstituicao(instituicaoRepository.findById(req.idInstituicao())
                .orElseThrow(() -> RecursoNaoEncontradoException.de("Instituição", req.idInstituicao())));
        oferta.setServico(servicoRepository.findById(req.idServico())
                .orElseThrow(() -> RecursoNaoEncontradoException.de("Serviço", req.idServico())));
        preencher(oferta, req);
        return mapper.toDetalhe(ofertaRepository.save(oferta));
    }

    @Transactional
    public OfertaDetalheResponse atualizarOferta(Long id, OfertaRequest req) {
        InstituicaoServico oferta = ofertaRepository.findComDetalhesById(id)
                .orElseThrow(() -> RecursoNaoEncontradoException.de("Oferta de serviço", id));
        preencher(oferta, req);
        return mapper.toDetalhe(oferta);
    }

    private void preencher(InstituicaoServico o, OfertaRequest req) {
        validarCusto(req.tipoCusto(), req.valor());
        o.setTipoCusto(req.tipoCusto());
        o.setValor(req.valor());
        o.setPublicoAtendido(req.publicoAtendido());
        o.setFormaContato(req.formaContato());
        if (req.ativo() != null) {
            o.setAtivo(req.ativo());
        }
    }

    /** Regra de negócio (no Java, não no banco): serviço gratuito não tem valor. */
    public static void validarCusto(TipoCusto tipoCusto, BigDecimal valor) {
        if (tipoCusto == TipoCusto.GRATUITO && valor != null && valor.signum() != 0) {
            throw new RegraNegocioException("Serviços gratuitos não podem ter valor.");
        }
    }
}
