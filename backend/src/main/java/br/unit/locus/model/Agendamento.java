package br.unit.locus.model;

import br.unit.locus.model.enums.StatusAgendamento;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;

@Entity
@Table(
    name = "agendamento",
    indexes = {
        @Index(name = "idx_agendamento_usuario", columnList = "id_usuario"),
        @Index(name = "idx_agendamento_servico_horario", columnList = "id_servico_horario"),
        @Index(name = "idx_agendamento_status", columnList = "status")
    }
)
@Getter
@Setter
@NoArgsConstructor
public class Agendamento {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_agendamento")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_usuario", nullable = false)
    private Usuario usuario;

    /** Sem unique: após um cancelamento, a mesma vaga pode receber novo agendamento. */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_servico_horario", nullable = false)
    private ServicoHorario servicoHorario;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private StatusAgendamento status = StatusAgendamento.PENDENTE;

    @CreationTimestamp
    @Column(name = "data_solicitacao", nullable = false, updatable = false)
    private LocalDateTime dataSolicitacao;

    @JdbcTypeCode(SqlTypes.LONG32VARCHAR)
    private String observacoes;

    /** Motivo informado pelo gestor ao recusar ou cancelar. */
    @JdbcTypeCode(SqlTypes.LONG32VARCHAR)
    private String motivo;
}