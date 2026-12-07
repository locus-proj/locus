package br.unit.locus.dto.agendamento;

import jakarta.validation.constraints.Size;

/** Motivo opcional (cancelamento). */
public record MotivoRequest(@Size(max = 1000) String motivo) { }
