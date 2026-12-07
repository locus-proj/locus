package br.unit.locus.dto.agenda;

import java.time.LocalDate;
import java.time.LocalTime;

public record SlotPreviewResponse(LocalDate data, LocalTime horaInicio, LocalTime horaFim) { }
