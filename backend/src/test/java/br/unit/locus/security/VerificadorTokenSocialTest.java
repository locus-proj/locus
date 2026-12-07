package br.unit.locus.security;

import br.unit.locus.config.LocusProperties;
import br.unit.locus.exception.CredenciaisInvalidasException;
import br.unit.locus.model.enums.ProvedorAuth;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.security.oauth2.jwt.Jwt;

import java.time.Instant;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

/**
 * Regras aplicadas depois que a assinatura do token já foi validada:
 * quem é institucional e quando o e-mail é confiável.
 */
class VerificadorTokenSocialTest {

    private static final String TENANT_UNIT = "11111111-2222-3333-4444-555555555555";
    private static final String OUTRO_TENANT = "99999999-8888-7777-6666-555555555555";

    private VerificadorTokenSocial verificador;

    @BeforeEach
    void setUp() {
        LocusProperties props = new LocusProperties("x", false, new LocusProperties.Cors(List.of()),
                new LocusProperties.Jwt("x", 60), new LocusProperties.Social(List.of("google-web"), "ms-app"),
                new LocusProperties.Institucional(ProvedorAuth.MICROSOFT, List.of("souunit.com.br:ALUNO"), TENANT_UNIT),
                new LocusProperties.AdminInicial(null, null, "Admin"), new LocusProperties.LimiteTentativas(true),
                new LocusProperties.Email("x@x"), new LocusProperties.RecuperacaoSenha(30));
        DominiosInstitucionais dominios = new DominiosInstitucionais(props);
        TenantInstitucional tenant = mock(TenantInstitucional.class);
        when(tenant.tenantId()).thenReturn(TENANT_UNIT);
        verificador = new VerificadorTokenSocial(props, dominios, tenant);
    }

    private Jwt microsoft(String tid, String email) {
        return Jwt.withTokenValue("t").header("alg", "RS256")
                .issuer("https://login.microsoftonline.com/" + tid + "/v2.0")
                .subject("sub").claim("tid", tid).claim("oid", "oid-1")
                .claim("preferred_username", email).claim("name", "Miguel Lins")
                .issuedAt(Instant.now()).expiresAt(Instant.now().plusSeconds(300)).build();
    }

    @Test
    @DisplayName("Conta @souunit.com.br emitida pelo tenant da UNIT é institucional")
    void institucionalDaUnit() {
        var id = verificador.identidadeMicrosoft(microsoft(TENANT_UNIT, "miguel.lins@souunit.com.br"));
        assertThat(id.institucional()).isTrue();
        assertThat(id.emailConfiavel()).isTrue();
        assertThat(id.idProvedor()).isEqualTo("oid-1");
    }

    @Test
    @DisplayName("E-mail @souunit.com.br vindo de outro tenant é recusado (tentativa de se passar por aluno)")
    void institucionalDeOutroTenant() {
        assertThatThrownBy(() -> verificador.identidadeMicrosoft(microsoft(OUTRO_TENANT, "miguel.lins@souunit.com.br")))
                .isInstanceOf(CredenciaisInvalidasException.class)
                .hasMessageContaining("conta institucional");
    }

    @Test
    @DisplayName("Conta Microsoft pessoal (Outlook/Hotmail) tem e-mail confiável, mas não é institucional")
    void contaPessoal() {
        var id = verificador.identidadeMicrosoft(microsoft(VerificadorTokenSocial.TENANT_CONTAS_PESSOAIS, "ana@outlook.com"));
        assertThat(id.institucional()).isFalse();
        assertThat(id.emailConfiavel()).isTrue();
    }

    @Test
    @DisplayName("Conta de outra organização: não institucional e e-mail não confiável")
    void outraOrganizacao() {
        var id = verificador.identidadeMicrosoft(microsoft(OUTRO_TENANT, "joao@empresa.com"));
        assertThat(id.institucional()).isFalse();
        assertThat(id.emailConfiavel()).isFalse();
    }

    @Test
    @DisplayName("Google Workspace com hd igual ao domínio institucional é institucional")
    void googleWorkspace() {
        Jwt jwt = Jwt.withTokenValue("t").header("alg", "RS256").subject("g-1")
                .claim("email", "ana@souunit.com.br").claim("email_verified", true).claim("hd", "souunit.com.br")
                .issuedAt(Instant.now()).expiresAt(Instant.now().plusSeconds(300)).build();
        assertThat(verificador.identidadeGoogle(jwt).institucional()).isTrue();
    }

    @Test
    @DisplayName("Google sem e-mail verificado é recusado")
    void googleNaoVerificado() {
        Jwt jwt = Jwt.withTokenValue("t").header("alg", "RS256").subject("g-1")
                .claim("email", "ana@gmail.com").claim("email_verified", false)
                .issuedAt(Instant.now()).expiresAt(Instant.now().plusSeconds(300)).build();
        assertThatThrownBy(() -> verificador.identidadeGoogle(jwt)).isInstanceOf(CredenciaisInvalidasException.class);
    }

    @Test
    void emissorMicrosoftCoerenteComTenant() {
        assertThat(VerificadorTokenSocial.emissorMicrosoftValido(microsoft(TENANT_UNIT, "a@b.com"))).isTrue();
        Jwt forjado = Jwt.withTokenValue("t").header("alg", "RS256")
                .issuer("https://login.microsoftonline.com/" + OUTRO_TENANT + "/v2.0").claim("tid", TENANT_UNIT)
                .issuedAt(Instant.now()).expiresAt(Instant.now().plusSeconds(300)).build();
        assertThat(VerificadorTokenSocial.emissorMicrosoftValido(forjado)).isFalse();
    }

    @Test
    void dominiosConfiguraveis() {
        var d = new DominiosInstitucionais(List.of("souunit.com.br:ALUNO", "unit.br:FUNCIONARIO"));
        assertThat(d.ehInstitucional("X@UNIT.BR")).isTrue();
        assertThat(d.tipoDe("x@unit.br")).contains(br.unit.locus.model.enums.TipoUsuario.FUNCIONARIO);
        assertThat(d.ehInstitucional("x@gmail.com")).isFalse();
    }
}
