package br.unit.locus.security;

import br.unit.locus.config.JwtConfig;
import br.unit.locus.config.LocusProperties;
import br.unit.locus.model.Usuario;
import br.unit.locus.model.enums.Perfil;
import br.unit.locus.model.enums.ProvedorAuth;
import org.junit.jupiter.api.Test;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;

import javax.crypto.SecretKey;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/** O token emitido pelo Locus é aceito pelo validador da própria API e carrega o perfil. */
class TokenServiceTest {

    private final LocusProperties props = new LocusProperties("http://localhost:4200", false,
            new LocusProperties.Cors(List.of()),
            new LocusProperties.Jwt("chave-de-teste-com-mais-de-32-caracteres!!", 60),
            new LocusProperties.Social(List.of(), null),
            new LocusProperties.Institucional(ProvedorAuth.MICROSOFT, List.of("souunit.com.br:ALUNO"), null),
            new LocusProperties.AdminInicial(null, null, "Admin"),
            new LocusProperties.LimiteTentativas(true),
            new LocusProperties.Email("x@x"),
            new LocusProperties.RecuperacaoSenha(30));

    @Test
    void geraTokenValidoComPerfil() {
        JwtConfig config = new JwtConfig();
        SecretKey chave = config.chaveJwt(props);
        TokenService tokenService = new TokenService(config.jwtEncoder(chave), props);
        JwtDecoder decoder = config.jwtDecoder(chave);

        Usuario u = new Usuario();
        u.setId(42L);
        u.setNome("Gestor");
        u.setEmail("gestor@locus.dev");
        u.setPerfil(Perfil.GESTOR);

        Jwt jwt = decoder.decode(tokenService.gerar(u));
        assertThat(jwt.getSubject()).isEqualTo("42");
        assertThat(jwt.getClaimAsString("perfil")).isEqualTo("GESTOR");
        assertThat(tokenService.validadeSegundos()).isEqualTo(3600);
    }

    @Test
    void recusaSegredoCurto() {
        LocusProperties curto = new LocusProperties("x", false, props.cors(),
                new LocusProperties.Jwt("curta", 60), props.social(), props.institucional(),
                props.adminInicial(), props.limiteTentativas(), props.email(), props.recuperacaoSenha());
        assertThatThrownBy(() -> new JwtConfig().chaveJwt(curto)).isInstanceOf(IllegalStateException.class);
    }
}
