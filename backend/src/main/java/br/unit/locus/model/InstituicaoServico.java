package br.unit.locus.model;

import br.unit.locus.model.enums.TipoCusto;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Entity
@Table(
    name = "instituicao_servico",
    uniqueConstraints = @UniqueConstraint(
        name = "uk_instituicao_servico", columnNames = {"id_instituicao", "id_servico"}),
    indexes = @Index(name = "idx_instituicao_servico_servico", columnList = "id_servico")
)
@Getter
@Setter
@NoArgsConstructor
public class InstituicaoServico {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_instituicao_servico")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_instituicao", nullable = false)
    private Instituicao instituicao;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_servico", nullable = false)
    private Servico servico;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_custo", nullable = false, length = 20)
    private TipoCusto tipoCusto;

    /** Nulo quando o serviço é gratuito. */
    @Column(precision = 10, scale = 2)
    private BigDecimal valor;

    @Column(name = "publico_atendido", length = 100)
    private String publicoAtendido;

    @Column(name = "forma_contato", length = 150)
    private String formaContato;

    @Column(nullable = false)
    private boolean ativo = true;
}