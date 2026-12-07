package br.unit.locus.model;

import br.unit.locus.model.enums.StatusFormulario;
import br.unit.locus.model.enums.TipoSolicitacao;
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
    name = "formulario_atualizacao",
    indexes = {
        @Index(name = "idx_formulario_instituicao", columnList = "id_instituicao"),
        @Index(name = "idx_formulario_status", columnList = "status")
    }
)
@Getter
@Setter
@NoArgsConstructor
public class FormularioAtualizacao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_formulario")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_instituicao", nullable = false)
    private Instituicao instituicao;

    /** Gestor que enviou a solicitação. */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_usuario_autor", nullable = false)
    private Usuario autor;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_solicitacao", nullable = false, length = 30)
    private TipoSolicitacao tipoSolicitacao;

    /** Dados propostos em formato JSON. */
    @JdbcTypeCode(SqlTypes.LONG32VARCHAR)
    @Column(name = "dados_enviados", nullable = false)
    private String dadosEnviados;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private StatusFormulario status = StatusFormulario.PENDENTE;

    /** Mensagem do administrador ao rejeitar ou pedir ajustes. */
    @JdbcTypeCode(SqlTypes.LONG32VARCHAR)
    @Column(name = "mensagem_moderacao")
    private String mensagemModeracao;

    @CreationTimestamp
    @Column(name = "data_envio", nullable = false, updatable = false)
    private LocalDateTime dataEnvio;
}