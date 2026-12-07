package br.unit.locus.dto.catalogo;

public record InstituicaoResponse(
        Long id,
        String nome,
        String endereco,
        String telefone,
        String email,
        String site
) { }
