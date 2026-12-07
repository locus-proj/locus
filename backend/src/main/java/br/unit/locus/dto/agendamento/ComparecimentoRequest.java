package br.unit.locus.dto.agendamento;

import jakarta.validation.constraints.NotNull;

public record ComparecimentoRequest(@NotNull(message = "Informe se o paciente compareceu.") Boolean compareceu) { }
