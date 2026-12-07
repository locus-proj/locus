package br.unit.locus.model;

import br.unit.locus.model.enums.CategoriaServico;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "servico")
@Getter
@Setter
@NoArgsConstructor
public class Servico {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_servico")
    private Long id;

    @Column(nullable = false, length = 100)
    private String nome;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private CategoriaServico categoria;

    @JdbcTypeCode(SqlTypes.LONG32VARCHAR)
    private String descricao;

    /** Serviços inativos somem da busca pública, mas o histórico é preservado (RN09.2). */
    @Column(nullable = false)
    private boolean ativo = true;
}