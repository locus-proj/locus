package br.unit.locus.dto.catalogo;

import br.unit.locus.model.enums.CategoriaServico;
import br.unit.locus.model.enums.TipoCusto;

import java.math.BigDecimal;

/** Ficha completa do serviço (RF02 / CDU02). */
public record OfertaDetalheResponse(
        Long id,
        Long idServico,
        String nome,
        CategoriaServico categoria,
        String descricao,
        String publicoAtendido,
        TipoCusto tipoCusto,
        BigDecimal valor,
        String formaContato,
        boolean ativo,
        InstituicaoResponse instituicao
) { }
