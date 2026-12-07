package br.unit.locus.service;

import br.unit.locus.dto.comum.PaginaResponse;
import br.unit.locus.dto.usuario.AdminAtualizarUsuarioRequest;
import br.unit.locus.dto.usuario.AlterarSenhaRequest;
import br.unit.locus.dto.usuario.AtualizarPerfilRequest;
import br.unit.locus.dto.usuario.UsuarioResponse;
import br.unit.locus.exception.RecursoNaoEncontradoException;
import br.unit.locus.exception.RegraNegocioException;
import br.unit.locus.mapper.UsuarioMapper;
import br.unit.locus.model.Usuario;
import br.unit.locus.model.enums.Perfil;
import br.unit.locus.model.enums.ProvedorAuth;
import br.unit.locus.model.enums.StatusAgendamento;
import br.unit.locus.model.enums.StatusHorario;
import br.unit.locus.repository.AgendamentoRepository;
import br.unit.locus.repository.InstituicaoRepository;
import br.unit.locus.repository.ProfissionalRepository;
import br.unit.locus.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final InstituicaoRepository instituicaoRepository;
    private final PasswordEncoder passwordEncoder;
    private final UsuarioMapper mapper;
    private final AcessoService acesso;
    private final AgendamentoRepository agendamentoRepository;
    private final ProfissionalRepository profissionalRepository;

    @Transactional(readOnly = true)
    public UsuarioResponse meusDados() {
        return mapper.toResponse(acesso.usuarioLogado());
    }

    @Transactional
    public UsuarioResponse atualizarPerfil(AtualizarPerfilRequest req) {
        Usuario usuario = acesso.usuarioLogado();
        usuario.setNome(req.nome().trim());
        usuario.setTelefone(req.telefone());
        usuario.setTipoUsuario(req.tipoUsuario());
        return mapper.toResponse(usuario);
    }

    @Transactional
    public void alterarSenha(AlterarSenhaRequest req) {
        Usuario usuario = acesso.usuarioLogado();
        if (usuario.getSenhaHash() == null) {
            throw new RegraNegocioException("Esta conta usa login social e não possui senha.");
        }
        if (!passwordEncoder.matches(req.senhaAtual(), usuario.getSenhaHash())) {
            throw new RegraNegocioException("A senha atual está incorreta.");
        }
        usuario.setSenhaHash(passwordEncoder.encode(req.novaSenha()));
    }

    @Transactional(readOnly = true)
    public PaginaResponse<UsuarioResponse> listar(Pageable pageable) {
        return PaginaResponse.de(usuarioRepository.findAll(pageable), mapper::toResponse);
    }

    /** ADMIN: define perfil, instituição do gestor e bloqueio da conta. */
    @Transactional
    public UsuarioResponse atualizarComoAdmin(Long id, AdminAtualizarUsuarioRequest req) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> RecursoNaoEncontradoException.de("Usuário", id));
        if (usuario.getId().equals(acesso.usuarioLogado().getId())
                && (req.perfil() != Perfil.ADMIN || !req.ativo())) {
            throw new RegraNegocioException("Você não pode remover o seu próprio acesso de administrador.");
        }
        if (req.perfil() == Perfil.GESTOR) {
            if (req.idInstituicao() == null) {
                throw new RegraNegocioException("Informe a instituição do gestor.");
            }
            usuario.setInstituicao(instituicaoRepository.findById(req.idInstituicao())
                    .orElseThrow(() -> RecursoNaoEncontradoException.de("Instituição", req.idInstituicao())));
        } else {
            usuario.setInstituicao(null);
        }
        usuario.setPerfil(req.perfil());
        usuario.setAtivo(req.ativo());
        return mapper.toResponse(usuario);
    }

    /**
     * LGPD (direito de eliminação): anonimiza os dados pessoais da própria conta.
     * Consultas futuras são canceladas e as vagas liberadas; o histórico passado é mantido sem identificar a pessoa.
     */
    @Transactional
    public void excluirMinhaConta() {
        Usuario usuario = acesso.usuarioLogado();
        if (usuario.getPerfil() == Perfil.ADMIN) {
            throw new RegraNegocioException("Administradores não podem excluir a própria conta. Peça a outro administrador.");
        }
        LocalDateTime agora = LocalDateTime.now();
        agendamentoRepository.findByUsuarioIdAndStatusIn(usuario.getId(),
                        List.of(StatusAgendamento.PENDENTE, StatusAgendamento.CONFIRMADO)).stream()
                .filter(a -> LocalDateTime.of(a.getServicoHorario().getHorario().getData(),
                        a.getServicoHorario().getHorario().getHoraInicio()).isAfter(agora))
                .forEach(a -> {
                    a.setStatus(StatusAgendamento.CANCELADO);
                    a.setMotivo("Conta excluída pelo usuário.");
                    a.getServicoHorario().setStatus(StatusHorario.LIBERADO);
                });
        profissionalRepository.findByUsuarioId(usuario.getId()).ifPresent(p -> p.setUsuario(null));
        usuario.setNome("Usuário removido");
        usuario.setEmail("removido-" + usuario.getId() + "@locus.invalid");
        usuario.setTelefone(null);
        usuario.setSenhaHash(null);
        usuario.setIdProvedor(null);
        usuario.setProvedorAuth(ProvedorAuth.LOCAL);
        usuario.setPerfil(Perfil.USUARIO);
        usuario.setInstituicao(null);
        usuario.setInstitucional(false);
        usuario.setAtivo(false);
    }
}
