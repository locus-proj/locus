package br.unit.locus.dto.usuario;

import br.unit.locus.model.enums.TipoUsuario;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Tela "Editar Perfil" do protótipo. */
public record AtualizarPerfilRequest(
        @NotBlank(message = "Informe o nome.") @Size(max = 150) String nome,
        @Size(max = 20) String telefone,
        @NotNull(message = "Informe o tipo de usuário.") TipoUsuario tipoUsuario
) { }
