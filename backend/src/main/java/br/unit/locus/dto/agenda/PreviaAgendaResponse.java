package br.unit.locus.dto.agenda;

import java.util.List;

/** Prévia dos horários que serão criados (CDU06, passo 5). */
public record PreviaAgendaResponse(int quantidade, List<SlotPreviewResponse> horarios) { }
