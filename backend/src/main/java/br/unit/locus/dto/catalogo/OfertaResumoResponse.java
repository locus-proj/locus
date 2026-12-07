package br.unit.locus.dto.catalogo;

import br.unit.locus.model.enums.CategoriaServico;
import br.unit.locus.model.enums.TipoCusto;

import java.math.BigDecimal;

/** Card da tela "Serviços" (lista com filtros). */
public record OfertaResumoResponse(
        Long id,
        Long idServico,
        String nome,
        CategoriaServico categoria,
        TipoCusto tipoCusto,
        BigDecimal valor,
        String publicoAtendido,
        String instituicao,
        boolean ativo
) { }
