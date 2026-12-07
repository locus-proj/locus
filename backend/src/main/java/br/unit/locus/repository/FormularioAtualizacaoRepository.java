package br.unit.locus.repository;

import br.unit.locus.model.FormularioAtualizacao;
import br.unit.locus.model.enums.StatusFormulario;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface FormularioAtualizacaoRepository extends JpaRepository<FormularioAtualizacao, Long> {

    @EntityGraph(attributePaths = {"instituicao", "autor"})
    Page<FormularioAtualizacao> findByStatus(StatusFormulario status, Pageable pageable);

    @EntityGraph(attributePaths = {"instituicao", "autor"})
    Page<FormularioAtualizacao> findAllBy(Pageable pageable);

    @EntityGraph(attributePaths = {"instituicao", "autor"})
    Page<FormularioAtualizacao> findByAutorId(Long idAutor, Pageable pageable);

    @EntityGraph(attributePaths = {"instituicao", "autor"})
    Optional<FormularioAtualizacao> findComDetalhesById(Long id);
}
