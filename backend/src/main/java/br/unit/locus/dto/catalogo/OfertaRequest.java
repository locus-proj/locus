package br.unit.locus.dto.catalogo;

import br.unit.locus.model.enums.TipoCusto;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

/** Vínculo instituição + serviço com custo, público e contato (CDU11, passo 4). */
public record OfertaRequest(
        @NotNull(message = "Informe a instituição.") Long idInstituicao,
        @NotNull(message = "Informe o serviço.") Long idServico,
        @NotNull(message = "Informe o tipo de custo.") TipoCusto tipoCusto,
        @DecimalMin(value = "0.00", message = "O valor não pode ser negativo.") BigDecimal valor,
        @Size(max = 100) String publicoAtendido,
        @Size(max = 150) String formaContato,
        Boolean ativo
) { }
