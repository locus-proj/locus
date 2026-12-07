package br.unit.locus.repository;

import br.unit.locus.model.TokenRedefinicaoSenha;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface TokenRedefinicaoSenhaRepository extends JpaRepository<TokenRedefinicaoSenha, Long> {

    @EntityGraph(attributePaths = "usuario")
    Optional<TokenRedefinicaoSenha> findByTokenHash(String tokenHash);
}
