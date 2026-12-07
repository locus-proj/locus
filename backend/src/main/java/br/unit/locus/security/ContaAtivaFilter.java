package br.unit.locus.security;

import br.unit.locus.repository.UsuarioRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/**
 * A cada requisição autenticada, confere no banco se a conta continua ativa e com o mesmo perfil do token.
 * Assim, bloquear uma conta, excluí-la ou mudar o perfil (ex.: GESTOR → USUARIO) vale imediatamente,
 * e não só quando o token expirar.
 * Não é um @Component de propósito: é registrado apenas dentro da cadeia do Spring Security (SecurityConfig).
 */
public class ContaAtivaFilter extends OncePerRequestFilter {

    private final UsuarioRepository usuarioRepository;
    private final RespostasSegurancaHandler respostas;

    public ContaAtivaFilter(UsuarioRepository usuarioRepository, RespostasSegurancaHandler respostas) {
        this.usuarioRepository = usuarioRepository;
        this.respostas = respostas;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth instanceof JwtAuthenticationToken jwtAuth) {
            Long id = Long.valueOf(jwtAuth.getToken().getSubject());
            String perfilToken = jwtAuth.getToken().getClaimAsString("perfil");
            var estado = usuarioRepository.findEstadoById(id).orElse(null);
            if (estado == null || !Boolean.TRUE.equals(estado.getAtivo())) {
                SecurityContextHolder.clearContext();
                respostas.naoAutenticado(response, "Conta desativada ou removida.");
                return;
            }
            if (!estado.getPerfil().name().equals(perfilToken)) {
                SecurityContextHolder.clearContext();
                respostas.naoAutenticado(response, "Suas permissões foram alteradas. Faça login novamente.");
                return;
            }
        }
        chain.doFilter(request, response);
    }
}
