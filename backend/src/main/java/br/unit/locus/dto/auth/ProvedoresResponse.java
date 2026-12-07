package br.unit.locus.dto.auth;

import java.util.List;

/**
 * Configuração pública dos botões de login para o Angular e o Flutter (Client IDs não são segredos).
 */
public record ProvedoresResponse(Google google, Microsoft microsoft, Institucional institucional) {

    public record Google(boolean habilitado, List<String> clientIds) { }

    /** authority: endereço usado pelo MSAL (Angular/Flutter) para abrir o login da Microsoft. */
    public record Microsoft(boolean habilitado, String clientId, String authority) { }

    public record Institucional(boolean habilitado, String provedor, List<String> dominios, String clientId,
                                String authority, String rotulo) { }
}
