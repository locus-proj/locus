package br.unit.locus.service;

import br.unit.locus.config.LocusProperties;
import br.unit.locus.dto.auth.CadastroRequest;
import br.unit.locus.dto.auth.LoginRequest;
import br.unit.locus.dto.auth.RedefinirSenhaRequest;
import br.unit.locus.dto.auth.TokenResponse;
import br.unit.locus.exception.ConflitoException;
import br.unit.locus.exception.CredenciaisInvalidasException;
import br.unit.locus.exception.RegraNegocioException;
import br.unit.locus.mapper.UsuarioMapper;
import br.unit.locus.model.TokenRedefinicaoSenha;
import br.unit.locus.model.Usuario;
import br.unit.locus.model.enums.Perfil;
import br.unit.locus.model.enums.ProvedorAuth;
import br.unit.locus.model.enums.TipoUsuario;
import br.unit.locus.repository.TokenRedefinicaoSenhaRepository;
import br.unit.locus.repository.UsuarioRepository;
import br.unit.locus.security.DominiosInstitucionais;
import br.unit.locus.security.TokenService;
import br.unit.locus.security.VerificadorTokenSocial.IdentidadeSocial;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Locale;

/** Cadastro, login (local, Google, Microsoft, institucional) e recuperação de senha (CDU03, RF04). */
@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private static final String MSG_LOGIN_INVALIDO = "E-mail ou senha incorretos.";
    private static final SecureRandom RANDOM = new SecureRandom();

    private final UsuarioRepository usuarioRepository;
    private final TokenRedefinicaoSenhaRepository tokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final TokenService tokenService;
    private final UsuarioMapper usuarioMapper;
    private final ApplicationEventPublisher eventos;
    private final LocusProperties props;
    private final DominiosInstitucionais dominios;

    @Transactional
    public TokenResponse cadastrar(CadastroRequest req) {
        String email = normalizarEmail(req.email());
        if (dominios.ehInstitucional(email)) {
            // O cadastro por e-mail não comprova que a pessoa é dona do endereço: contas institucionais
            // só entram autenticadas pela própria instituição
            throw new RegraNegocioException("E-mails @" + DominiosInstitucionais.dominioDe(email)
                    + " entram pelo botão \"Entrar com conta institucional\".");
        }
        if (usuarioRepository.existsByEmail(email)) {
            throw new ConflitoException("E-mail já cadastrado no sistema.");
        }
        Usuario usuario = new Usuario();
        usuario.setNome(req.nome().trim());
        usuario.setEmail(email);
        usuario.setTelefone(req.telefone());
        usuario.setTipoUsuario(req.tipoUsuario());
        usuario.setSenhaHash(passwordEncoder.encode(req.senha()));
        usuario.setProvedorAuth(ProvedorAuth.LOCAL);
        usuario.setTermosAceitosEm(LocalDateTime.now());
        usuarioRepository.save(usuario);
        return emitirToken(usuario);
    }

    @Transactional(readOnly = true)
    public TokenResponse login(LoginRequest req) {
        Usuario usuario = usuarioRepository.findByEmail(normalizarEmail(req.email()))
                .orElseThrow(() -> new CredenciaisInvalidasException(MSG_LOGIN_INVALIDO));
        if (usuario.getSenhaHash() == null) {
            throw new CredenciaisInvalidasException("Esta conta usa login com "
                    + nomeProvedor(usuario.getProvedorAuth()) + ".");
        }
        if (!passwordEncoder.matches(req.senha(), usuario.getSenhaHash())) {
            throw new CredenciaisInvalidasException(MSG_LOGIN_INVALIDO);
        }
        verificarAtivo(usuario);
        return emitirToken(usuario);
    }

    /**
     * Login com Google, Microsoft ou conta institucional.
     * 1. Procura o usuário pelo identificador do provedor (sub/oid).
     * 2. Se não existir, procura pelo e-mail: só vincula a uma conta existente quando o provedor garante
     *    que o e-mail é do usuário (emailConfiavel); caso contrário, recusa para evitar sequestro de conta.
     * 3. Se não existir, cria a conta (tipo pelo domínio institucional ou COMUNIDADE, ajustável em "Editar Perfil").
     */
    @Transactional
    public TokenResponse loginSocial(IdentidadeSocial identidade, Boolean aceiteTermos) {
        if (identidade.email() == null || identidade.email().isBlank()) {
            throw new CredenciaisInvalidasException("A conta não informou um e-mail.");
        }
        String email = normalizarEmail(identidade.email());
        Usuario usuario = usuarioRepository
                .findByProvedorAuthAndIdProvedor(identidade.provedor(), identidade.idProvedor())
                .orElseGet(() -> usuarioRepository.findByEmail(email)
                        .map(existente -> vincular(existente, identidade))
                        .orElseGet(() -> criarUsuarioSocial(identidade, email)));
        if (identidade.institucional() && !usuario.isInstitucional()) {
            usuario.setInstitucional(true);
            if (usuario.getTipoUsuario() == TipoUsuario.COMUNIDADE) {
                dominios.tipoDe(email).ifPresent(usuario::setTipoUsuario);
            }
        }
        if (Boolean.TRUE.equals(aceiteTermos) && usuario.getTermosAceitosEm() == null) {
            usuario.setTermosAceitosEm(LocalDateTime.now());
        }
        promoverAdminInicial(usuario, identidade);
        verificarAtivo(usuario);
        return emitirToken(usuario);
    }

    private Usuario vincular(Usuario existente, IdentidadeSocial identidade) {
        if (!identidade.emailConfiavel()) {
            throw new ConflitoException("Este e-mail já está cadastrado com login por "
                    + nomeProvedor(existente.getProvedorAuth()) + ". Entre usando essa opção.");
        }
        log.info("Conta {} vinculada ao login {}", existente.getId(), identidade.provedor());
        existente.setProvedorAuth(identidade.provedor());
        existente.setIdProvedor(identidade.idProvedor());
        // Contas locais de e-mails comuns podem ter sido criadas por terceiros (o cadastro não comprova o e-mail):
        // ao vincular, a senha antiga deixa de valer. E-mails institucionais só têm senha se criados pela administração.
        if (!dominios.ehInstitucional(existente.getEmail())) {
            existente.setSenhaHash(null);
        }
        return existente;
    }

    private Usuario criarUsuarioSocial(IdentidadeSocial identidade, String email) {
        Usuario usuario = new Usuario();
        usuario.setNome(identidade.nome() != null && !identidade.nome().isBlank() ? identidade.nome() : email);
        usuario.setEmail(email);
        usuario.setProvedorAuth(identidade.provedor());
        usuario.setIdProvedor(identidade.idProvedor());
        usuario.setInstitucional(identidade.institucional());
        if (identidade.institucional()) {
            dominios.tipoDe(email).ifPresent(usuario::setTipoUsuario);
        }
        return usuarioRepository.save(usuario);
    }

    /** O e-mail definido em LOCUS_ADMIN_EMAIL vira ADMIN ao entrar com uma conta de e-mail verificado. */
    private void promoverAdminInicial(Usuario usuario, IdentidadeSocial identidade) {
        String adminEmail = normalizarEmail(props.adminInicial().email());
        if (adminEmail != null && !adminEmail.isBlank() && identidade.emailConfiavel()
                && adminEmail.equals(usuario.getEmail()) && usuario.getPerfil() != Perfil.ADMIN) {
            log.info("Usuário {} promovido a ADMIN (LOCUS_ADMIN_EMAIL).", usuario.getId());
            usuario.setPerfil(Perfil.ADMIN);
        }
    }

    /**
     * "Esqueci minha senha": sempre responde da mesma forma, exista ou não o e-mail
     * (para não revelar quais e-mails estão cadastrados).
     */
    @Transactional
    public void solicitarRedefinicao(String emailInformado) {
        usuarioRepository.findByEmail(normalizarEmail(emailInformado))
                .filter(u -> u.getSenhaHash() != null && u.isAtivo())
                .ifPresent(usuario -> {
                    String token = gerarTokenAleatorio();
                    long validade = props.recuperacaoSenha().validadeMinutos();
                    TokenRedefinicaoSenha registro = new TokenRedefinicaoSenha();
                    registro.setUsuario(usuario);
                    registro.setTokenHash(hash(token));
                    registro.setExpiraEm(LocalDateTime.now().plusMinutes(validade));
                    tokenRepository.save(registro);

                    String link = props.frontendUrl() + "/redefinir-senha?token=" + token;
                    eventos.publishEvent(new EmailEvento(usuario.getEmail(), "Redefinição de senha", """
                            Olá, %s!

                            Recebemos um pedido para redefinir a sua senha no Locus.
                            Acesse o link abaixo (válido por %d minutos):

                            %s

                            Se não foi você, ignore este e-mail.""".formatted(usuario.getNome(), validade, link)));
                });
    }

    @Transactional
    public void redefinirSenha(RedefinirSenhaRequest req) {
        TokenRedefinicaoSenha registro = tokenRepository.findByTokenHash(hash(req.token()))
                .orElseThrow(() -> new RegraNegocioException("Link de redefinição inválido."));
        if (registro.isUsado() || registro.getExpiraEm().isBefore(LocalDateTime.now())) {
            throw new RegraNegocioException("Link de redefinição expirado. Solicite um novo.");
        }
        registro.setUsado(true);
        registro.getUsuario().setSenhaHash(passwordEncoder.encode(req.novaSenha()));
    }

    // ------------------------------------------------------------------

    private TokenResponse emitirToken(Usuario usuario) {
        return new TokenResponse(tokenService.gerar(usuario), "Bearer",
                tokenService.validadeSegundos(), usuarioMapper.toResponse(usuario));
    }

    private void verificarAtivo(Usuario usuario) {
        if (!usuario.isAtivo()) {
            throw new CredenciaisInvalidasException("Conta desativada. Procure a coordenação da clínica.");
        }
    }

    public static String normalizarEmail(String email) {
        return email == null ? null : email.trim().toLowerCase(Locale.ROOT);
    }

    private static String nomeProvedor(ProvedorAuth provedor) {
        return switch (provedor) {
            case LOCAL -> "e-mail e senha";
            case GOOGLE -> "Google";
            case MICROSOFT -> "Microsoft";
        };
    }

    private static String gerarTokenAleatorio() {
        byte[] bytes = new byte[32];
        RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    static String hash(String valor) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(valor.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
