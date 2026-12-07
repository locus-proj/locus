package br.unit.locus.repository;

import br.unit.locus.model.Profissional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProfissionalRepository extends JpaRepository<Profissional, Long> {

    @EntityGraph(attributePaths = {"instituicaoServico.servico", "usuario"})
    List<Profissional> findByInstituicaoServicoIdOrderByNome(Long idOferta);

    @EntityGraph(attributePaths = {"instituicaoServico.servico", "usuario"})
    List<Profissional> findByInstituicaoServicoInstituicaoIdOrderByNome(Long idInstituicao);

    @EntityGraph(attributePaths = {"instituicaoServico.servico", "instituicaoServico.instituicao", "usuario"})
    Optional<Profissional> findComDetalhesById(Long id);

    Optional<Profissional> findByUsuarioId(Long idUsuario);

    boolean existsByUsuarioId(Long idUsuario);
}
