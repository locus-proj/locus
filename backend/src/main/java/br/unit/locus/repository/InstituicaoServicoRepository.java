package br.unit.locus.repository;

import br.unit.locus.model.InstituicaoServico;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.List;
import java.util.Optional;

/** Ofertas de serviço (serviço + instituição + custo). Base do catálogo público (RF01, RF02). */
public interface InstituicaoServicoRepository
        extends JpaRepository<InstituicaoServico, Long>, JpaSpecificationExecutor<InstituicaoServico> {

    /** @EntityGraph carrega serviço e instituição na mesma consulta (evita o problema N+1). */
    @Override
    @EntityGraph(attributePaths = {"servico", "instituicao"})
    Page<InstituicaoServico> findAll(Specification<InstituicaoServico> spec, Pageable pageable);

    @EntityGraph(attributePaths = {"servico", "instituicao"})
    Optional<InstituicaoServico> findComDetalhesById(Long id);

    @EntityGraph(attributePaths = {"servico", "instituicao"})
    List<InstituicaoServico> findByInstituicaoIdOrderByServicoNome(Long idInstituicao);

    boolean existsByInstituicaoIdAndServicoId(Long idInstituicao, Long idServico);
}
