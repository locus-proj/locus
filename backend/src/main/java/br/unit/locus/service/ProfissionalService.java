package br.unit.locus.service;

import br.unit.locus.dto.profissional.ProfissionalRequest;
import br.unit.locus.dto.profissional.ProfissionalResponse;
import br.unit.locus.exception.ConflitoException;
import br.unit.locus.exception.RecursoNaoEncontradoException;
import br.unit.locus.mapper.ProfissionalMapper;
import br.unit.locus.model.InstituicaoServico;
import br.unit.locus.model.Profissional;
import br.unit.locus.model.Usuario;
import br.unit.locus.model.enums.Perfil;
import br.unit.locus.repository.InstituicaoServicoRepository;
import br.unit.locus.repository.ProfissionalRepository;
import br.unit.locus.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/** Cadastro de profissionais (estagiários, supervisores, contratados) pelo gestor (CDU06). */
@Service
@RequiredArgsConstructor
public class ProfissionalService {

    private final ProfissionalRepository profissionalRepository;
    private final InstituicaoServicoRepository ofertaRepository;
    private final UsuarioRepository usuarioRepository;
    private final ProfissionalMapper mapper;
    private final AcessoService acesso;

    @Transactional(readOnly = true)
    public List<ProfissionalResponse> listar(Long idOferta) {
        List<Profissional> lista;
        if (idOferta != null) {
            acesso.verificarAcessoInstituicao(buscarOferta(idOferta).getInstituicao().getId());
            lista = profissionalRepository.findByInstituicaoServicoIdOrderByNome(idOferta);
        } else {
            Long instituicao = acesso.instituicaoDoGestor();
            lista = instituicao == null
                    ? profissionalRepository.findAll()
                    : profissionalRepository.findByInstituicaoServicoInstituicaoIdOrderByNome(instituicao);
        }
        return lista.stream().map(mapper::toResponse).toList();
    }

    @Transactional
    public ProfissionalResponse criar(ProfissionalRequest req) {
        Profissional profissional = new Profissional();
        preencher(profissional, req);
        return mapper.toResponse(profissionalRepository.save(profissional));
    }

    @Transactional
    public ProfissionalResponse atualizar(Long id, ProfissionalRequest req) {
        Profissional profissional = profissionalRepository.findComDetalhesById(id)
                .orElseThrow(() -> RecursoNaoEncontradoException.de("Profissional", id));
        acesso.verificarAcessoInstituicao(profissional.getInstituicaoServico().getInstituicao().getId());
        preencher(profissional, req);
        return mapper.toResponse(profissional);
    }

    private void preencher(Profissional p, ProfissionalRequest req) {
        InstituicaoServico oferta = buscarOferta(req.idOferta());
        acesso.verificarAcessoInstituicao(oferta.getInstituicao().getId());
        p.setInstituicaoServico(oferta);
        p.setNome(req.nome().trim());
        p.setTipoVinculo(req.tipoVinculo());
        p.setRegistroProfissional(req.registroProfissional());
        p.setUsuario(req.idUsuario() == null ? null : vincularUsuario(p, req.idUsuario()));
    }

    /** O usuário vinculado passa a ter o perfil PROFISSIONAL (acessa painel e comparecimento). */
    private Usuario vincularUsuario(Profissional p, Long idUsuario) {
        Usuario usuario = usuarioRepository.findById(idUsuario)
                .orElseThrow(() -> RecursoNaoEncontradoException.de("Usuário", idUsuario));
        boolean jaVinculadoAOutro = profissionalRepository.findByUsuarioId(idUsuario)
                .filter(outro -> !outro.getId().equals(p.getId())).isPresent();
        if (jaVinculadoAOutro) {
            throw new ConflitoException("Este usuário já está vinculado a outro profissional.");
        }
        if (usuario.getPerfil() == Perfil.USUARIO) {
            usuario.setPerfil(Perfil.PROFISSIONAL);
        }
        return usuario;
    }

    private InstituicaoServico buscarOferta(Long idOferta) {
        return ofertaRepository.findComDetalhesById(idOferta)
                .orElseThrow(() -> RecursoNaoEncontradoException.de("Oferta de serviço", idOferta));
    }
}
