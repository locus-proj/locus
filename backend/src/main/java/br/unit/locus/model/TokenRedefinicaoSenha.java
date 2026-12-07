package br.unit.locus.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

/**
 * Token do link "Esqueci minha senha" (válido por 30 minutos, uso único).
 * O banco guarda apenas o hash SHA-256 do token: quem tiver acesso ao banco não consegue usar o link.
 */
@Entity
@Table(
    name = "token_redefinicao_senha",
    uniqueConstraints = @UniqueConstraint(name = "uk_token_redefinicao_hash", columnNames = "token_hash"),
    indexes = @Index(name = "idx_token_redefinicao_usuario", columnList = "id_usuario")
)
@Getter
@Setter
@NoArgsConstructor
public class TokenRedefinicaoSenha {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_token")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_usuario", nullable = false)
    private Usuario usuario;

    @Column(name = "token_hash", nullable = false, length = 64)
    private String tokenHash;

    @Column(name = "expira_em", nullable = false)
    private LocalDateTime expiraEm;

    @Column(nullable = false)
    private boolean usado = false;
}
