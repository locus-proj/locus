package br.unit.locus.dto.agenda;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Set;

/**
 * Geração da grade de horários em lote (CDU06, RF06).
 * Ex.: de 01/12 a 31/12, segundas e quartas, das 08:00 às 11:00, sessões de 60 min.
 */
public record GerarAgendaRequest(
        @NotNull(message = "Informe a oferta de serviço.") Long idOferta,
        /** Opcional: vazio = "qualquer profissional". */
        Long idProfissional,
        @NotNull(message = "Informe a data inicial.") LocalDate dataInicio,
        @NotNull(message = "Informe a data final.") LocalDate dataFim,
        @NotEmpty(message = "Informe os dias da semana.") Set<DayOfWeek> diasSemana,
        @NotNull(message = "Informe o horário da primeira consulta.") LocalTime horaPrimeiraConsulta,
        @NotNull(message = "Informe o horário da última consulta.") LocalTime horaUltimaConsulta,
        @NotNull @Min(value = 10, message = "Duração mínima: 10 minutos.")
        @Max(value = 240, message = "Duração máxima: 240 minutos.") Integer duracaoMinutos
) { }
