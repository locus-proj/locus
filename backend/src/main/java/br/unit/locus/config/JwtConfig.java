package br.unit.locus.config;

import com.nimbusds.jose.jwk.source.ImmutableSecret;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;

/**
 * Chaves do JWT do Locus. O mesmo segredo assina (encoder) e valida (decoder) os tokens (algoritmo HS256).
 */
@Configuration
public class JwtConfig {

    private static final int TAMANHO_MINIMO_SEGREDO = 32;

    @Bean
    public SecretKey chaveJwt(LocusProperties props) {
        String segredo = props.jwt().secret();
        if (segredo == null || segredo.length() < TAMANHO_MINIMO_SEGREDO) {
            throw new IllegalStateException(
                    "Configure locus.jwt.secret (variável LOCUS_JWT_SECRET) com pelo menos "
                            + TAMANHO_MINIMO_SEGREDO + " caracteres.");
        }
        return new SecretKeySpec(segredo.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
    }

    @Bean
    public JwtEncoder jwtEncoder(SecretKey chaveJwt) {
        return new NimbusJwtEncoder(new ImmutableSecret<>(chaveJwt));
    }

    /** Usado pelo Spring Security (OAuth2 Resource Server) para validar o "Authorization: Bearer". */
    @Bean
    public JwtDecoder jwtDecoder(SecretKey chaveJwt) {
        return NimbusJwtDecoder.withSecretKey(chaveJwt).macAlgorithm(MacAlgorithm.HS256).build();
    }

    /** BCrypt: as senhas nunca são gravadas em texto (RN04.2). */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
