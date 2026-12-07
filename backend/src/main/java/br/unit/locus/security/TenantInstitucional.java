package br.unit.locus.security;

import br.unit.locus.config.LocusProperties;
import br.unit.locus.exception.ServicoIndisponivelException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.time.Duration;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Descobre o ID do tenant Microsoft (Entra ID) da instituição a partir do domínio de e-mail.
 * Ex.: souunit.com.br → https://login.microsoftonline.com/souunit.com.br/v2.0/.well-known/openid-configuration
 * devolve "issuer": "https://login.microsoftonline.com/<tenant-id>/v2.0".
 * <p>
 * O tenant é o que garante que a conta foi autenticada pela própria UNIT: o e-mail sozinho não basta,
 * porque em outros tenants qualquer administrador pode cadastrar um e-mail arbitrário.
 * Pode ser fixado na variável MICROSOFT_TENANT_INSTITUCIONAL (recomendado em produção).
 */
@Slf4j
@Component
public class TenantInstitucional {

    private static final Pattern ISSUER = Pattern.compile("https://login\\.microsoftonline\\.com/([0-9a-fA-F-]{36})/v2\\.0");

    private final String configurado;
    private final DominiosInstitucionais dominios;
    private final RestClient http;
    private volatile String descoberto;

    public TenantInstitucional(LocusProperties props, DominiosInstitucionais dominios) {
        this.configurado = props.institucional().microsoftTenantId();
        this.dominios = dominios;
        SimpleClientHttpRequestFactory fabrica = new SimpleClientHttpRequestFactory();
        fabrica.setConnectTimeout(Duration.ofSeconds(5));
        fabrica.setReadTimeout(Duration.ofSeconds(5));
        this.http = RestClient.builder().requestFactory(fabrica).build();
    }

    public String tenantId() {
        if (configurado != null && !configurado.isBlank()) {
            return configurado.trim();
        }
        if (descoberto == null) {
            synchronized (this) {
                if (descoberto == null) {
                    descoberto = descobrir();
                }
            }
        }
        return descoberto;
    }

    @SuppressWarnings("unchecked")
    private String descobrir() {
        String dominio = dominios.lista().stream().findFirst()
                .orElseThrow(() -> new ServicoIndisponivelException("Nenhum domínio institucional configurado."));
        String url = "https://login.microsoftonline.com/" + dominio + "/v2.0/.well-known/openid-configuration";
        try {
            Map<String, Object> config = http.get().uri(url).retrieve().body(Map.class);
            String issuer = config == null ? null : String.valueOf(config.get("issuer"));
            Matcher m = issuer == null ? null : ISSUER.matcher(issuer);
            if (m == null || !m.matches()) {
                throw new IllegalStateException("issuer inesperado: " + issuer);
            }
            log.info("Tenant Microsoft institucional de {} descoberto: {}", dominio, m.group(1));
            return m.group(1);
        } catch (Exception ex) {
            log.warn("Não foi possível descobrir o tenant Microsoft de {}: {}", dominio, ex.getMessage());
            throw new ServicoIndisponivelException(
                    "Não foi possível validar a conta institucional agora. Tente novamente em instantes.");
        }
    }
}
