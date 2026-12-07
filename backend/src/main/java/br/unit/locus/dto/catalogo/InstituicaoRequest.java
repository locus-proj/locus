package br.unit.locus.dto.catalogo;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record InstituicaoRequest(
        @NotBlank(message = "Informe o nome.") @Size(max = 150) String nome,
        @NotBlank(message = "Informe o endereço.") @Size(max = 255) String endereco,
        @Size(max = 20) String telefone,
        @Email(message = "E-mail inválido.") @Size(max = 150) String email,
        @Size(max = 255) String site
) { }
