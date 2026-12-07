package br.unit.locus.model;

import br.unit.locus.model.enums.TipoVinculo;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(
    name = "profissional",
    uniqueConstraints = @UniqueConstraint(name = "uk_profissional_usuario", columnNames = "id_usuario"),
    indexes = @Index(name = "idx_profissional_inst_servico", columnList = "id_instituicao_servico")
)
@Getter
@Setter
@NoArgsConstructor
public class Profissional {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_profissional")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_instituicao_servico", nullable = false)
    private InstituicaoServico instituicaoServico;

    /** Conta de acesso do profissional (CDU07, CDU08). Opcional. */
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_usuario")
    private Usuario usuario;

    @Column(nullable = false, length = 150)
    private String nome;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_vinculo", nullable = false, length = 30)
    private TipoVinculo tipoVinculo;

    /** CRP, CREFITO, CRO ou matrícula do aluno. */
    @Column(name = "registro_profissional", length = 50)
    private String registroProfissional;
}