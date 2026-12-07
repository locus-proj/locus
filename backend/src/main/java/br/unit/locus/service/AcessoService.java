package br.unit.locus.service;

import br.unit.locus.exception.AcessoNegadoException;
import br.unit.locus.exception.RecursoNaoEncontradoException;
import br.unit.locus.model.Usuario;
import br.unit.locus.model.enums.Perfil;
import br.unit.locus.repository.UsuarioRepository;
import br.unit.locus.security.UsuarioAtual;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

/**
 * Regras de escopo: o ADMIN vê tudo; o GESTOR só gerencia a instituição à qual está vinculado.
 */
@Service
@RequiredArgsConstructor
public class AcessoService {

    private final UsuarioAtual usuarioAtual;
    private final UsuarioRepository usuarioRepository;

    public Usuario usuarioLogado() {
        Long id = usuarioAtual.id();
        return usuarioRepository.findById(id).orElseThrow(() -> RecursoNaoEncontradoException.de("Usuário", id));
    }

    public boolean isAdmin() {
        return usuarioAtual.isAdmin();
    }

    /** Instituição administrada pelo gestor logado; null para ADMIN (sem restrição). */
    public Long instituicaoDoGestor() {
        if (isAdmin()) {
            return null;
        }
        Usuario usuario = usuarioLogado();
        if (usuario.getPerfil() != Perfil.GESTOR || usuario.getInstituicao() == null) {
            throw new AcessoNegadoException("Seu usuário não está vinculado a nenhuma instituição.");
        }
        return usuario.getInstituicao().getId();
    }

    public void verificarAcessoInstituicao(Long idInstituicao) {
        Long minha = instituicaoDoGestor();
        if (minha != null && !minha.equals(idInstituicao)) {
            throw new AcessoNegadoException("Você só pode gerenciar dados da sua instituição.");
        }
    }
}
