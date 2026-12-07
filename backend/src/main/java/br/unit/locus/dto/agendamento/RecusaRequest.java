package br.unit.locus.dto.agendamento;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** O motivo é obrigatório ao recusar (o solicitante é informado). */
public record RecusaRequest(
        @NotBlank(message = "Informe o motivo da recusa.") @Size(max = 1000) String motivo
) { }
