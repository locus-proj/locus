package br.unit.locus.repository;

import br.unit.locus.model.Agendamento;
import br.unit.locus.model.enums.StatusAgendamento;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface AgendamentoRepository extends JpaRepository<Agendamento, Long>, JpaSpecificationExecutor<Agendamento> {


    @EntityGraph(attributePaths = {
            "usuario", "servicoHorario.horario", "servicoHorario.profissional",
            "servicoHorario.instituicaoServico.servico", "servicoHorario.instituicaoServico.instituicao"})
    Optional<Agendamento> findComDetalhesById(Long id);

    @Override
    @EntityGraph(attributePaths = {
            "usuario", "servicoHorario.horario", "servicoHorario.profissional",
            "servicoHorario.instituicaoServico.servico", "servicoHorario.instituicaoServico.instituicao"})
    Page<Agendamento> findAll(Specification<Agendamento> spec, Pageable pageable);

    @Override
    @EntityGraph(attributePaths = {
            "usuario", "servicoHorario.horario", "servicoHorario.profissional",
            "servicoHorario.instituicaoServico.servico", "servicoHorario.instituicaoServico.instituicao"})
    List<Agendamento> findAll(Specification<Agendamento> spec);

    @EntityGraph(attributePaths = {"servicoHorario.horario"})
    List<Agendamento> findByUsuarioIdAndStatusIn(Long idUsuario, Collection<StatusAgendamento> status);

    /** Existe agendamento ativo nesta vaga? (RN06.3: vaga com consulta ativa não pode ser excluída) */
    boolean existsByServicoHorarioIdAndStatusIn(Long idVaga, Collection<StatusAgendamento> status);
}
