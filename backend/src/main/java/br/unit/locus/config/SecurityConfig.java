package br.unit.locus.config;

import br.unit.locus.repository.UsuarioRepository;
import br.unit.locus.security.ContaAtivaFilter;
import br.unit.locus.security.LimiteTentativasFilter;
import br.unit.locus.security.RespostasSegurancaHandler;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;
import org.springframework.security.oauth2.server.resource.web.authentication.BearerTokenAuthenticationFilter;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

/**
 * Segurança da API: stateless, autenticação por JWT (cabeçalho "Authorization: Bearer <token>").
 * - Rotas públicas: catálogo, login/cadastro, Swagger e health check.
 * - Demais rotas: exigem token. As permissões por perfil ficam nos controllers (@PreAuthorize).
 */
@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    private static final String[] ROTAS_PUBLICAS = {
            "/actuator/health",
            "/v3/api-docs/**",
            "/swagger-ui/**",
            "/swagger-ui.html",
            "/api/v1/auth/cadastro",
            "/api/v1/auth/login",
            "/api/v1/auth/google",
            "/api/v1/auth/microsoft",
            "/api/v1/auth/institucional",
            "/api/v1/auth/provedores",
            "/api/v1/auth/esqueci-senha",
            "/api/v1/auth/redefinir-senha",
            "/error",
            // Página de teste de login social: só existe no perfil dev (pasta static-dev)
            "/login-teste.html"
    };

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http, RespostasSegurancaHandler handler,
                                                   UsuarioRepository usuarioRepository, LocusProperties props) throws Exception {
        if (props.limiteTentativas().habilitado()) {
            http.addFilterBefore(new LimiteTentativasFilter(handler), BearerTokenAuthenticationFilter.class);
        }
        http
                // API REST stateless (JWT no cabeçalho): sem sessão e sem cookies, então CSRF não se aplica
                .csrf(AbstractHttpConfigurer::disable)
                .cors(Customizer.withDefaults())
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                        .requestMatchers(ROTAS_PUBLICAS).permitAll()
                        // Catálogo público (RF01, RF02): consulta sem login
                        .requestMatchers(HttpMethod.GET, "/api/v1/servicos/**").permitAll()
                        .anyRequest().authenticated())
                .oauth2ResourceServer(o -> o
                        .jwt(jwt -> jwt.jwtAuthenticationConverter(conversorPerfis()))
                        .authenticationEntryPoint(handler))
                .exceptionHandling(e -> e
                        .authenticationEntryPoint(handler)
                        .accessDeniedHandler(handler))
                // Conta bloqueada, excluída ou com perfil alterado perde o acesso na hora
                .addFilterAfter(new ContaAtivaFilter(usuarioRepository, handler), BearerTokenAuthenticationFilter.class);
        return http.build();
    }

    /** Transforma o claim "perfil" do token (ex.: GESTOR) na permissão ROLE_GESTOR. */
    private JwtAuthenticationConverter conversorPerfis() {
        JwtGrantedAuthoritiesConverter perfis = new JwtGrantedAuthoritiesConverter();
        perfis.setAuthoritiesClaimName("perfil");
        perfis.setAuthorityPrefix("ROLE_");
        JwtAuthenticationConverter conversor = new JwtAuthenticationConverter();
        conversor.setJwtGrantedAuthoritiesConverter(perfis);
        return conversor;
    }

    /** CORS: permite que o Angular (outro endereço/porta) chame a API pelo navegador. */
    @Bean
    public CorsConfigurationSource corsConfigurationSource(LocusProperties props) {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(props.cors().allowedOrigins());
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("Authorization", "Content-Type"));
        config.setMaxAge(3600L);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}
