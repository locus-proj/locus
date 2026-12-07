package br.unit.locus.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalTime;

@Entity
@Table(
    name = "horario_disponivel",
    uniqueConstraints = @UniqueConstraint(
        name = "uk_horario_disponivel", columnNames = {"data", "hora_inicio", "hora_fim"}),
    indexes = @Index(name = "idx_horario_data", columnList = "data")
)
@Getter
@Setter
@NoArgsConstructor
public class HorarioDisponivel {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_horario")
    private Long id;

    @Column(nullable = false)
    private LocalDate data;

    @Column(name = "hora_inicio", nullable = false)
    private LocalTime horaInicio;

    @Column(name = "hora_fim", nullable = false)
    private LocalTime horaFim;
}