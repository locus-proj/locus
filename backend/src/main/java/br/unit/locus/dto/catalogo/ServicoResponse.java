package br.unit.locus.dto.catalogo;

import br.unit.locus.model.enums.CategoriaServico;

public record ServicoResponse(
        Long id,
        String nome,
        CategoriaServico categoria,
        String descricao,
        boolean ativo
) { }
