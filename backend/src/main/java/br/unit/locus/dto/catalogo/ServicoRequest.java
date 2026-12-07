package br.unit.locus.dto.catalogo;

import br.unit.locus.model.enums.CategoriaServico;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Serviço do catálogo global (ex.: "Psicoterapia Individual"). */
public record ServicoRequest(
        @NotBlank(message = "Informe o nome.") @Size(max = 100) String nome,
        @NotNull(message = "Informe a categoria.") CategoriaServico categoria,
        String descricao,
        Boolean ativo
) { }
