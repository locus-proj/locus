package br.unit.locus.service;

import br.unit.locus.dto.agenda.GerarAgendaRequest;
import br.unit.locus.exception.RegraNegocioException;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/** Testes unitários da geração de horários em lote (função pura, sem banco). */
class AgendaServiceTest {

    // 2030-01-07 é uma segunda-feira
    private static final LocalDate SEGUNDA = LocalDate.of(2030, 1, 7);

    private GerarAgendaRequest req(LocalDate inicio, LocalDate fim, Set<DayOfWeek> dias,
                                   String primeira, String ultima, int duracao) {
        return new GerarAgendaRequest(1L, null, inicio, fim, dias,
                LocalTime.parse(primeira), LocalTime.parse(ultima), duracao);
    }

    @Test
    @DisplayName("Gera um horário para cada intervalo, apenas nos dias da semana escolhidos")
    void geraSlotsNosDiasEscolhidos() {
        var slots = AgendaService.calcularSlots(req(SEGUNDA, SEGUNDA.plusDays(6),
                Set.of(DayOfWeek.MONDAY, DayOfWeek.WEDNESDAY), "08:00", "10:00", 60));

        assertThat(slots).hasSize(6); // 2 dias x (08h, 09h, 10h)
        assertThat(slots).extracting(AgendaService.Slot::data)
                .containsOnly(SEGUNDA, SEGUNDA.plusDays(2));
        assertThat(slots.getFirst().inicio()).isEqualTo(LocalTime.of(8, 0));
        assertThat(slots.getFirst().fim()).isEqualTo(LocalTime.of(9, 0));
        assertThat(slots.getLast().inicio()).isEqualTo(LocalTime.of(10, 0));
    }

    @Test
    @DisplayName("Sessões de 30 minutos entre 14:00 e 15:30 geram 4 horários")
    void respeitaDuracao() {
        var slots = AgendaService.calcularSlots(req(SEGUNDA, SEGUNDA, Set.of(DayOfWeek.MONDAY), "14:00", "15:30", 30));
        assertThat(slots).extracting(AgendaService.Slot::inicio).containsExactly(
                LocalTime.of(14, 0), LocalTime.of(14, 30), LocalTime.of(15, 0), LocalTime.of(15, 30));
    }

    @Test
    @DisplayName("Recusa período com data final antes da inicial")
    void recusaPeriodoInvertido() {
        assertThatThrownBy(() -> AgendaService.calcularSlots(
                req(SEGUNDA, SEGUNDA.minusDays(1), Set.of(DayOfWeek.MONDAY), "08:00", "09:00", 60)))
                .isInstanceOf(RegraNegocioException.class);
    }

    @Test
    @DisplayName("Recusa última consulta antes da primeira")
    void recusaHorarioInvertido() {
        assertThatThrownBy(() -> AgendaService.calcularSlots(
                req(SEGUNDA, SEGUNDA, Set.of(DayOfWeek.MONDAY), "10:00", "08:00", 60)))
                .isInstanceOf(RegraNegocioException.class);
    }

    @Test
    @DisplayName("Detecta sobreposição de horários no mesmo dia (RN06.2)")
    void detectaSobreposicao() {
        var slot = new AgendaService.Slot(SEGUNDA, LocalTime.of(9, 0), LocalTime.of(10, 0));
        assertThat(slot.sobrepoe(SEGUNDA, LocalTime.of(9, 30), LocalTime.of(10, 30))).isTrue();
        assertThat(slot.sobrepoe(SEGUNDA, LocalTime.of(10, 0), LocalTime.of(11, 0))).isFalse(); // encostado não conflita
        assertThat(slot.sobrepoe(SEGUNDA.plusDays(1), LocalTime.of(9, 0), LocalTime.of(10, 0))).isFalse();
    }

    @Test
    @DisplayName("Dias fora do período não geram horários")
    void semDiasCorrespondentes() {
        List<AgendaService.Slot> slots = AgendaService.calcularSlots(
                req(SEGUNDA, SEGUNDA, Set.of(DayOfWeek.FRIDAY), "08:00", "09:00", 60));
        assertThat(slots).isEmpty();
    }
}
