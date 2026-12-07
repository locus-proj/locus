package br.unit.locus.security;

import br.unit.locus.exception.CredenciaisInvalidasException;
import br.unit.locus.model.enums.Perfil;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Component;

/** Lê, do token da requisição atual, quem é o usuário logado e qual o seu perfil. */
@Component
public class UsuarioAtual {

    public Long id() {
        return Long.valueOf(jwt().getSubject());
    }

    public Perfil perfil() {
        return Perfil.valueOf(jwt().getClaimAsString("perfil"));
    }

    public boolean isAdmin() {
        return perfil() == Perfil.ADMIN;
    }

    private Jwt jwt() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof Jwt jwt)) {
            throw new CredenciaisInvalidasException("Usuário não autenticado.");
        }
        return jwt;
    }
}
