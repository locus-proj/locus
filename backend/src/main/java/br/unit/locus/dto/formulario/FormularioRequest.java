package br.unit.locus.dto.formulario;

import br.unit.locus.model.enums.CategoriaServico;
import br.unit.locus.model.enums.TipoCusto;
import br.unit.locus.model.enums.TipoSolicitacao;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

/**
 * Solicitação de atualização enviada pelo gestor (CDU09, RF05).
 * Campos nulos = "não alterar". Para NOVO_SERVICO, nome e categoria são obrigatórios;
 * para os demais tipos, idOferta é obrigatório.
 */
public record FormularioRequest(
        @NotNull(message = "Informe o tipo de solicitação.") TipoSolicitacao tipoSolicitacao,
        Long idOferta,
        @Size(max = 100) String nome,
        CategoriaServico categoria,
        String descricao,
        @Size(max = 100) String publicoAtendido,
        TipoCusto tipoCusto,
        @DecimalMin(value = "0.00", message = "O valor não pode ser negativo.") BigDecimal valor,
        @Size(max = 150) String formaContato,
        @Size(max = 1000) String justificativa
) { }
