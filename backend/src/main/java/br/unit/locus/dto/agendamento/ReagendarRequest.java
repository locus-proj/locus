package br.unit.locus.dto.agendamento;

import jakarta.validation.constraints.NotNull;

public record ReagendarRequest(@NotNull(message = "Informe a nova vaga.") Long idNovaVaga) { }
