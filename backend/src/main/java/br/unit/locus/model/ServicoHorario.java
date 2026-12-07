package br.unit.locus.model;

import br.unit.locus.model.enums.StatusHorario;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(
    name = "servico_horario",
    indexes = {
        @Index(name = "idx_servico_horario_inst_servico", columnList = "id_instituicao_servico"),
        @Index(name = "idx_servico_horario_horario", columnList = "id_horario"),
        @Index(name = "idx_servico_horario_profissional", columnList = "id_profissional"),
        @Index(name = "idx_servico_horario_status", columnList = "status")
    }
)
@Getter
@Setter
@NoArgsConstructor
public class ServicoHorario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_servico_horario")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_instituicao_servico", nullable = false)
    private InstituicaoServico instituicaoServico;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_horario", nullable = false)
    private HorarioDisponivel horario;

    /** Opcional: permite a opção "qualquer profissional" (CDU04). */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_profissional")
    private Profissional profissional;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private StatusHorario status = StatusHorario.LIBERADO;

    /** Controle de concorrência (RN03.3): impede duas reservas simultâneas da mesma vaga. */
    @Version
    private Long versao;
}