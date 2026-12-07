package br.unit.locus.security;

import br.unit.locus.config.LocusProperties;
import br.unit.locus.exception.CredenciaisInvalidasException;
import br.unit.locus.exception.RegraNegocioException;
import br.unit.locus.model.enums.ProvedorAuth;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.oauth2.jwt.JwtTimestampValidator;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Set;
import java.util.function.Predicate;

/**
 * Valida o "ID token" que o Angular/Flutter recebe ao fazer login no Google, na Microsoft
 * ou com a conta institucional (Microsoft 365 da UNIT, e-mails @souunit.com.br).
 * Confere a assinatura (chaves públicas do provedor), o emissor, a validade e o público (audience = nossos Client IDs).
 * Só depois disso a API confia no e-mail e no identificador do usuário.
 */
@Slf4j
@Component
public class VerificadorTokenSocial {

    private static final String GOOGLE_JWKS = "https://www.googleapis.com/oauth2/v3/certs";
    private static final Set<String> GOOGLE_EMISSORES = Set.of("https://accounts.google.com", "accounts.google.com");
    private static final String MICROSOFT_JWKS = "https://login.microsoftonline.com/common/discovery/v2.0/keys";
    /** Tenant das contas Microsoft pessoais (Outlook, Hotmail, Live): e-mail verificado pela própria Microsoft. */
    static final String TENANT_CONTAS_PESSOAIS = "9188040d-6c67-4c5b-b112-36a304b66dad";

    private final List<String> googleClientIds;
    private final String microsoftClientId;
    private final ProvedorAuth provedorInstitucional;
    private final DominiosInstitucionais dominios;
    private final TenantInstitucional tenant;
    private NimbusJwtDecoder googleDecoder;
    private NimbusJwtDecoder microsoftDecoder;

    public VerificadorTokenSocial(LocusProperties props, DominiosInstitucionais dominios, TenantInstitucional tenant) {
        this.googleClientIds = props.social().googleClientIds().stream().filter(s -> !s.isBlank()).toList();
        this.microsoftClientId = props.social().microsoftClientId();
        this.provedorInstitucional = props.institucional().provedor();
        this.dominios = dominios;
        this.tenant = tenant;
    }

    /**
     * Dados confiáveis extraídos do token, já validado.
     *
     * @param institucional  a conta pertence à instituição (tenant/domínio Google Workspace verificado)
     * @param emailConfiavel o provedor garante que o e-mail pertence ao usuário (permite vincular a uma conta existente)
     */
    public record IdentidadeSocial(ProvedorAuth provedor, String idProvedor, String email, String nome,
                                   boolean institucional, boolean emailConfiavel) { }

    public boolean googleHabilitado() {
        return !googleClientIds.isEmpty();
    }

    public boolean microsoftHabilitado() {
        return microsoftClientId != null && !microsoftClientId.isBlank();
    }

    public List<String> googleClientIds() {
        return googleClientIds;
    }

    public String microsoftClientId() {
        return microsoftClientId;
    }

    public ProvedorAuth provedorInstitucional() {
        return provedorInstitucional;
    }

    public boolean institucionalHabilitado() {
        return dominios.habilitado() && (provedorInstitucional == ProvedorAuth.GOOGLE ? googleHabilitado() : microsoftHabilitado());
    }

    // ======================= Entradas =======================

    public IdentidadeSocial verificarGoogle(String idToken) {
        if (!googleHabilitado()) {
            throw new RegraNegocioException("Login com Google não configurado (defina GOOGLE_CLIENT_IDS).");
        }
        return identidadeGoogle(decodificar(google(), idToken));
    }

    public IdentidadeSocial verificarMicrosoft(String idToken) {
        if (!microsoftHabilitado()) {
            throw new RegraNegocioException("Login com Microsoft não configurado (defina MICROSOFT_CLIENT_ID).");
        }
        return identidadeMicrosoft(decodificar(microsoft(), idToken));
    }

    /** Botão "Entrar com conta institucional": só aceita contas da instituição. */
    public IdentidadeSocial verificarInstitucional(String idToken) {
        if (!dominios.habilitado()) {
            throw new RegraNegocioException("Login institucional não configurado (defina LOCUS_DOMINIOS_INSTITUCIONAIS).");
        }
        IdentidadeSocial identidade = provedorInstitucional == ProvedorAuth.GOOGLE
                ? verificarGoogle(idToken) : verificarMicrosoft(idToken);
        if (!identidade.institucional()) {
            throw new CredenciaisInvalidasException("Use o seu e-mail institucional ("
                    + String.join(", ", dominios.lista().stream().map(d -> "@" + d).toList()) + ").");
        }
        return identidade;
    }

    // ======================= Regras sobre o token já validado =======================

    IdentidadeSocial identidadeGoogle(Jwt jwt) {
        if (!Boolean.TRUE.equals(jwt.getClaimAsBoolean("email_verified"))) {
            throw new CredenciaisInvalidasException("O e-mail da conta Google não está verificado.");
        }
        String email = jwt.getClaimAsString("email");
        // "hd" só existe em contas Google Workspace e indica o domínio gerenciado pela organização
        String hd = jwt.getClaimAsString("hd");
        boolean institucional = hd != null && dominios.ehDominioInstitucional(hd)
                && hd.equalsIgnoreCase(DominiosInstitucionais.dominioDe(email));
        return new IdentidadeSocial(ProvedorAuth.GOOGLE, jwt.getSubject(), email, jwt.getClaimAsString("name"),
                institucional, true);
    }

    IdentidadeSocial identidadeMicrosoft(Jwt jwt) {
        String email = jwt.getClaimAsString("email");
        if (email == null || email.isBlank()) {
            email = jwt.getClaimAsString("preferred_username");
        }
        String tid = jwt.getClaimAsString("tid");
        String oid = jwt.getClaimAsString("oid");
        boolean institucional = false;
        if (dominios.ehInstitucional(email)) {
            // E-mail da instituição só é aceito se o token foi emitido pelo tenant da instituição
            if (provedorInstitucional != ProvedorAuth.MICROSOFT || !tenant.tenantId().equalsIgnoreCase(tid)) {
                throw new CredenciaisInvalidasException(
                        "Contas @" + DominiosInstitucionais.dominioDe(email)
                                + " devem entrar pelo botão \"Entrar com conta institucional\".");
            }
            institucional = true;
        }
        boolean emailConfiavel = institucional || TENANT_CONTAS_PESSOAIS.equalsIgnoreCase(tid);
        return new IdentidadeSocial(ProvedorAuth.MICROSOFT, oid != null ? oid : jwt.getSubject(),
                email, jwt.getClaimAsString("name"), institucional, emailConfiavel);
    }

    // ======================= Decodificadores =======================

    private Jwt decodificar(NimbusJwtDecoder decoder, String idToken) {
        try {
            return decoder.decode(idToken);
        } catch (JwtException ex) {
            log.debug("ID token social recusado: {}", ex.getMessage());
            throw new CredenciaisInvalidasException("Token de login inválido ou expirado.");
        }
    }

    private synchronized NimbusJwtDecoder google() {
        if (googleDecoder == null) {
            googleDecoder = NimbusJwtDecoder.withJwkSetUri(GOOGLE_JWKS).build();
            googleDecoder.setJwtValidator(new DelegatingOAuth2TokenValidator<>(
                    new JwtTimestampValidator(),
                    validar(jwt -> jwt.getIssuer() != null && GOOGLE_EMISSORES.contains(jwt.getIssuer().toString()),
                            "Emissor do token Google inválido."),
                    validar(jwt -> jwt.getAudience() != null && jwt.getAudience().stream().anyMatch(googleClientIds::contains),
                            "Token Google emitido para outro aplicativo.")));
        }
        return googleDecoder;
    }

    private synchronized NimbusJwtDecoder microsoft() {
        if (microsoftDecoder == null) {
            microsoftDecoder = NimbusJwtDecoder.withJwkSetUri(MICROSOFT_JWKS).build();
            microsoftDecoder.setJwtValidator(new DelegatingOAuth2TokenValidator<>(
                    new JwtTimestampValidator(),
                    validar(VerificadorTokenSocial::emissorMicrosoftValido, "Emissor do token Microsoft inválido."),
                    validar(jwt -> jwt.getAudience() != null && jwt.getAudience().contains(microsoftClientId),
                            "Token Microsoft emitido para outro aplicativo.")));
        }
        return microsoftDecoder;
    }

    /** Emissor no formato https://login.microsoftonline.com/{tid}/v2.0, coerente com o tenant do próprio token. */
    static boolean emissorMicrosoftValido(Jwt jwt) {
        String tid = jwt.getClaimAsString("tid");
        return tid != null && jwt.getIssuer() != null
                && jwt.getIssuer().toString().equals("https://login.microsoftonline.com/" + tid + "/v2.0");
    }

    private static OAuth2TokenValidator<Jwt> validar(Predicate<Jwt> regra, String erro) {
        return jwt -> regra.test(jwt)
                ? OAuth2TokenValidatorResult.success()
                : OAuth2TokenValidatorResult.failure(new OAuth2Error("invalid_token", erro, null));
    }
}
