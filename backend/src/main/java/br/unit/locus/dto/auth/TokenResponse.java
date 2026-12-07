package br.unit.locus.dto.auth;

import br.unit.locus.dto.usuario.UsuarioResponse;

/** Resposta de qualquer login: o mesmo JWT do Locus, seja local, Google ou Microsoft. */
public record TokenResponse(
        String accessToken,
        String tipo,
        long expiraEmSegundos,
        UsuarioResponse usuario
) { }
