package br.unit.locus.dto.agenda;

import br.unit.locus.model.enums.StatusHorario;
import br.unit.locus.model.enums.TipoVinculo;

import java.time.LocalDate;
import java.time.LocalTime;

/** Vaga de atendimento exibida no calendário de agendamento. */
public record VagaResponse(
        Long id,
        LocalDate data,
        LocalTime horaInicio,
        LocalTime horaFim,
        StatusHorario status,
        Long idProfissional,
        String profissional,
        TipoVinculo tipoVinculo
) { }
