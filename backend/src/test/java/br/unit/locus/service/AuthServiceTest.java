package br.unit.locus.service;

import br.unit.locus.config.LocusProperties;
import br.unit.locus.dto.auth.CadastroRequest;
import br.unit.locus.dto.auth.LoginRequest;
import br.unit.locus.exception.ConflitoException;
import br.unit.locus.exception.CredenciaisInvalidasException;
import br.unit.locus.exception.RegraNegocioException;
import br.unit.locus.mapper.UsuarioMapper;
import br.unit.locus.model.Usuario;
import br.unit.locus.model.enums.Perfil;
import br.unit.locus.model.enums.ProvedorAuth;
import br.unit.locus.model.enums.TipoUsuario;
import br.unit.locus.repository.TokenRedefinicaoSenhaRepository;
import br.unit.locus.repository.UsuarioRepository;
import br.unit.locus.security.DominiosInstitucionais;
import br.unit.locus.security.TokenService;
import br.unit.locus.security.VerificadorTokenSocial.IdentidadeSocial;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock UsuarioRepository usuarioRepository;
    @Mock TokenRedefinicaoSenhaRepository tokenRepository;
    @Mock PasswordEncoder passwordEncoder;
    @Mock TokenService tokenService;
    @Mock UsuarioMapper usuarioMapper;
    @Mock ApplicationEventPublisher eventos;
    @Mock LocusProperties props;
    AuthService service;

    @BeforeEach
    void setUp() {
        service = new AuthService(usuarioRepository, tokenRepository, passwordEncoder, tokenService, usuarioMapper,
                eventos, props, new DominiosInstitucionais(List.of("souunit.com.br:ALUNO")));
    }

    private CadastroRequest cadastro(String email) {
        return new CadastroRequest("Ana", email, null, TipoUsuario.ALUNO, "Senha@123", true);
    }

    private void semAdminInicial() {
        when(props.adminInicial()).thenReturn(new LocusProperties.AdminInicial(null, null, "Admin"));
    }

    @Test
    void cadastroComEmailDuplicado() {
        when(usuarioRepository.existsByEmail("ana@locus.dev")).thenReturn(true);
        assertThatThrownBy(() -> service.cadastrar(cadastro(" ANA@locus.dev ")))
                .isInstanceOf(ConflitoException.class)
                .hasMessage("E-mail já cadastrado no sistema.");
        verify(usuarioRepository, never()).save(any());
    }

    @Test
    void cadastroGravaEmailNormalizadoSenhaCriptografadaEAceite() {
        when(usuarioRepository.existsByEmail("ana@locus.dev")).thenReturn(false);
        when(passwordEncoder.encode("Senha@123")).thenReturn("$2a$hash");
        service.cadastrar(cadastro("Ana@Locus.dev"));
        verify(usuarioRepository).save(argThat(u -> u.getEmail().equals("ana@locus.dev")
                && u.getSenhaHash().equals("$2a$hash") && u.getTermosAceitosEm() != null));
    }

    @Test
    @DisplayName("E-mail institucional não pode ser cadastrado com senha (só pelo login institucional)")
    void cadastroInstitucionalBloqueado() {
        assertThatThrownBy(() -> service.cadastrar(cadastro("miguel.lins@SOUUNIT.com.br")))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessageContaining("conta institucional");
        verify(usuarioRepository, never()).save(any());
    }

    @Test
    void loginComSenhaErrada() {
        Usuario u = new Usuario();
        u.setSenhaHash("$2a$hash");
        when(usuarioRepository.findByEmail("ana@locus.dev")).thenReturn(Optional.of(u));
        when(passwordEncoder.matches("errada", "$2a$hash")).thenReturn(false);
        assertThatThrownBy(() -> service.login(new LoginRequest("ana@locus.dev", "errada")))
                .isInstanceOf(CredenciaisInvalidasException.class)
                .hasMessage("E-mail ou senha incorretos.");
    }

    @Test
    void loginDeContaDesativada() {
        Usuario u = new Usuario();
        u.setSenhaHash("$2a$hash");
        u.setAtivo(false);
        when(usuarioRepository.findByEmail("ana@locus.dev")).thenReturn(Optional.of(u));
        when(passwordEncoder.matches("certa", "$2a$hash")).thenReturn(true);
        assertThatThrownBy(() -> service.login(new LoginRequest("ana@locus.dev", "certa")))
                .isInstanceOf(CredenciaisInvalidasException.class)
                .hasMessageContaining("desativada");
    }

    @Test
    @DisplayName("Primeiro login institucional cria a conta como ALUNO institucional")
    void primeiroLoginInstitucional() {
        semAdminInicial();
        when(usuarioRepository.findByProvedorAuthAndIdProvedor(ProvedorAuth.MICROSOFT, "oid-1")).thenReturn(Optional.empty());
        when(usuarioRepository.findByEmail("miguel.lins@souunit.com.br")).thenReturn(Optional.empty());
        when(usuarioRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        service.loginSocial(new IdentidadeSocial(ProvedorAuth.MICROSOFT, "oid-1", "Miguel.Lins@souunit.com.br",
                "Miguel Lins", true, true), true);

        verify(usuarioRepository).save(argThat(u -> u.isInstitucional() && u.getTipoUsuario() == TipoUsuario.ALUNO
                && u.getEmail().equals("miguel.lins@souunit.com.br") && u.getSenhaHash() == null));
    }

    @Test
    @DisplayName("Login social com e-mail não confiável não toma conta existente")
    void naoVinculaEmailNaoConfiavel() {
        Usuario existente = new Usuario();
        existente.setEmail("ana@gmail.com");
        existente.setProvedorAuth(ProvedorAuth.LOCAL);
        when(usuarioRepository.findByProvedorAuthAndIdProvedor(any(), any())).thenReturn(Optional.empty());
        when(usuarioRepository.findByEmail("ana@gmail.com")).thenReturn(Optional.of(existente));

        assertThatThrownBy(() -> service.loginSocial(new IdentidadeSocial(ProvedorAuth.MICROSOFT, "oid-x",
                "ana@gmail.com", "Ana", false, false), null))
                .isInstanceOf(ConflitoException.class);
        assertThat(existente.getIdProvedor()).isNull();
    }

    @Test
    @DisplayName("Google com e-mail verificado vincula a conta existente e invalida a senha antiga")
    void vinculaEmailConfiavel() {
        semAdminInicial();
        Usuario existente = new Usuario();
        existente.setEmail("ana@gmail.com");
        existente.setSenhaHash("$2a$antiga");
        when(usuarioRepository.findByProvedorAuthAndIdProvedor(any(), any())).thenReturn(Optional.empty());
        when(usuarioRepository.findByEmail("ana@gmail.com")).thenReturn(Optional.of(existente));

        service.loginSocial(new IdentidadeSocial(ProvedorAuth.GOOGLE, "sub-1", "ana@gmail.com", "Ana", false, true), null);

        assertThat(existente.getProvedorAuth()).isEqualTo(ProvedorAuth.GOOGLE);
        assertThat(existente.getIdProvedor()).isEqualTo("sub-1");
        assertThat(existente.getSenhaHash()).isNull();
    }

    @Test
    @DisplayName("LOCUS_ADMIN_EMAIL vira ADMIN no login institucional")
    void promoveAdminInicial() {
        when(props.adminInicial()).thenReturn(new LocusProperties.AdminInicial("miguel.lins@souunit.com.br", null, "Admin"));
        Usuario u = new Usuario();
        u.setEmail("miguel.lins@souunit.com.br");
        when(usuarioRepository.findByProvedorAuthAndIdProvedor(ProvedorAuth.MICROSOFT, "oid-1")).thenReturn(Optional.of(u));

        service.loginSocial(new IdentidadeSocial(ProvedorAuth.MICROSOFT, "oid-1", "miguel.lins@souunit.com.br",
                "Miguel", true, true), null);

        assertThat(u.getPerfil()).isEqualTo(Perfil.ADMIN);
        assertThat(u.isInstitucional()).isTrue();
    }

    @Test
    void hashDoTokenEhDeterministico() {
        assertThat(AuthService.hash("abc")).isEqualTo(AuthService.hash("abc")).hasSize(64);
    }
}
