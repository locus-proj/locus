package br.unit.locus.dto.auth;

import jakarta.validation.constraints.NotBlank;

/**
 * ID token obtido pelo Angular/Flutter ao fazer login no Google, na Microsoft ou com a conta institucional.
 * aceiteTermos: enviado pela tela de login quando o usuário marca o aceite (registrado no primeiro acesso).
 */
public record LoginSocialRequest(
        @NotBlank(message = "Informe o idToken.") String idToken,
        Boolean aceiteTermos
) { }
