package br.unit.locus.dto.usuario;

import br.unit.locus.model.enums.Perfil;
import jakarta.validation.constraints.NotNull;

/** Usado pelo ADMIN para definir perfis (ex.: tornar alguém GESTOR de uma instituição) e bloquear contas. */
public record AdminAtualizarUsuarioRequest(
        @NotNull(message = "Informe o perfil.") Perfil perfil,
        Long idInstituicao,
        @NotNull(message = "Informe se a conta está ativa.") Boolean ativo
) { }
