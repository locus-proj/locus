package br.unit.locus.model;

import br.unit.locus.model.enums.Perfil;
import br.unit.locus.model.enums.ProvedorAuth;
import br.unit.locus.model.enums.TipoUsuario;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.ColumnDefault;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(
    name = "usuario",
    uniqueConstraints = @UniqueConstraint(name = "uk_usuario_email", columnNames = "email"),
    indexes = @Index(name = "idx_usuario_id_provedor", columnList = "id_provedor")
)
@Getter
@Setter
@NoArgsConstructor
public class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_usuario")
    private Long id;

    @Column(nullable = false, length = 150)
    private String nome;

    /** Sempre gravado em minúsculas (normalizado no Service). */
    @Column(nullable = false, length = 150)
    private String email;

    @Column(length = 20)
    private String telefone;

    /** Padrão COMUNIDADE: no primeiro login social o tipo é desconhecido; o usuário ajusta em "Editar Perfil". */
    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_usuario", nullable = false, length = 20)
    private TipoUsuario tipoUsuario = TipoUsuario.COMUNIDADE;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Perfil perfil = Perfil.USUARIO;

    /** Hash BCrypt. Nulo para quem entra com Google ou Microsoft. */
    @Column(name = "senha_hash", length = 255)
    private String senhaHash;

    @Enumerated(EnumType.STRING)
    @Column(name = "provedor_auth", nullable = false, length = 20)
    private ProvedorAuth provedorAuth = ProvedorAuth.LOCAL;

    /**
     * Identificador fixo do usuário no provedor: "sub" (Google) ou "oid" (Microsoft).
     * Nulo para LOCAL. Índice simples (não unique) por portabilidade; a unicidade é garantida no Service.
     */
    @Column(name = "id_provedor", length = 255)
    private String idProvedor;

    /** Conta desativada não consegue fazer login, mas o histórico é preservado. */
    @Column(nullable = false)
    @ColumnDefault("true")
    private boolean ativo = true;

    /** Conta institucional verificada (ex.: aluno @souunit.com.br autenticado pelo Microsoft 365 da UNIT). */
    @Column(nullable = false)
    @ColumnDefault("false")
    private boolean institucional = false;

    /** Quando o usuário aceitou os Termos de Uso e a Política de Privacidade (LGPD). */
    @Column(name = "termos_aceitos_em")
    private LocalDateTime termosAceitosEm;

    /** Preenchido apenas para GESTOR: a instituição que ele administra. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_instituicao")
    private Instituicao instituicao;

    @CreationTimestamp
    @Column(name = "data_cadastro", nullable = false, updatable = false)
    private LocalDateTime dataCadastro;
}
