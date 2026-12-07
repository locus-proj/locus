package br.unit.locus.config;

import br.unit.locus.model.Usuario;
import br.unit.locus.model.enums.Perfil;
import br.unit.locus.model.enums.ProvedorAuth;
import br.unit.locus.model.enums.TipoUsuario;
import br.unit.locus.repository.UsuarioRepository;
import br.unit.locus.service.AuthService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

/**
 * Garante que exista um administrador em produção (o cadastro público só cria USUARIO).
 * Variáveis: LOCUS_ADMIN_EMAIL (obrigatória para ativar), LOCUS_ADMIN_SENHA (opcional) e LOCUS_ADMIN_NOME.
 * <ul>
 *   <li>Usuário já existe com esse e-mail → é promovido a ADMIN e reativado.</li>
 *   <li>Não existe e há senha → é criado com login por e-mail e senha.</li>
 *   <li>Não existe e não há senha → será promovido no primeiro login institucional/Google/Microsoft.</li>
 * </ul>
 */
@Slf4j
@Order(0)
@Component
@RequiredArgsConstructor
public class AdminInicialRunner implements ApplicationRunner {

    private static final int TAMANHO_MINIMO_SENHA = 12;

    private final LocusProperties props;
    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        LocusProperties.AdminInicial cfg = props.adminInicial();
        String email = AuthService.normalizarEmail(cfg.email());
        if (email == null || email.isBlank()) {
            return;
        }
        usuarioRepository.findByEmail(email).ifPresentOrElse(usuario -> {
            if (usuario.getPerfil() != Perfil.ADMIN || !usuario.isAtivo()) {
                usuario.setPerfil(Perfil.ADMIN);
                usuario.setInstituicao(null);
                usuario.setAtivo(true);
                log.info("Administrador inicial {} promovido a ADMIN.", email);
            }
        }, () -> {
            String senha = cfg.senha();
            if (senha == null || senha.isBlank()) {
                log.info("Administrador inicial {} será promovido no primeiro login com conta verificada.", email);
                return;
            }
            if (senha.length() < TAMANHO_MINIMO_SENHA) {
                throw new IllegalStateException("LOCUS_ADMIN_SENHA deve ter pelo menos " + TAMANHO_MINIMO_SENHA + " caracteres.");
            }
            Usuario admin = new Usuario();
            admin.setNome(cfg.nome());
            admin.setEmail(email);
            admin.setSenhaHash(passwordEncoder.encode(senha));
            admin.setProvedorAuth(ProvedorAuth.LOCAL);
            admin.setPerfil(Perfil.ADMIN);
            admin.setTipoUsuario(TipoUsuario.FUNCIONARIO);
            admin.setTermosAceitosEm(LocalDateTime.now());
            usuarioRepository.save(admin);
            log.info("Administrador inicial {} criado.", email);
        });
    }
}
