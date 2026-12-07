package br.unit.locus.dto.agendamento;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record SolicitarAgendamentoRequest(
        @NotNull(message = "Informe a vaga escolhida.") Long idVaga,
        @Size(max = 1000) String observacoes
) { }
