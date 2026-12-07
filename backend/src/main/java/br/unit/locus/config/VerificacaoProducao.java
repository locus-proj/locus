package br.unit.locus.config;

import org.springframework.boot.context.event.ApplicationEnvironmentPreparedEvent;
import org.springframework.context.ApplicationListener;
import org.springframework.core.env.ConfigurableEnvironment;
import org.springframework.core.env.Profiles;

import java.util.List;

/**
 * No perfil prod, impede a API de subir sem as variáveis obrigatórias e diz exatamente quais faltam
 * (em vez de um erro técnico do banco ou do Spring).
 */
public class VerificacaoProducao implements ApplicationListener<ApplicationEnvironmentPreparedEvent> {

    static final List<String> OBRIGATORIAS = List.of(
            "DB_URL", "DB_USERNAME", "DB_PASSWORD", "LOCUS_JWT_SECRET", "LOCUS_CORS_ORIGINS", "LOCUS_FRONTEND_URL");

    @Override
    public void onApplicationEvent(ApplicationEnvironmentPreparedEvent event) {
        ConfigurableEnvironment env = event.getEnvironment();
        if (!env.acceptsProfiles(Profiles.of("prod"))) {
            return;
        }
        List<String> faltando = OBRIGATORIAS.stream()
                .filter(nome -> {
                    String valor = env.getProperty(nome);
                    return valor == null || valor.isBlank();
                })
                .toList();
        if (!faltando.isEmpty()) {
            throw new IllegalStateException("Perfil prod: defina as variáveis de ambiente obrigatórias "
                    + faltando + " (modelo em deploy/.env.example).");
        }
    }
}
