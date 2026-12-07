package br.unit.locus.repository;

import br.unit.locus.model.ServicoHorario;
import br.unit.locus.model.enums.StatusHorario;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

/** Vagas de atendimento (serviço + horário + profissional). */
public interface ServicoHorarioRepository extends JpaRepository<ServicoHorario, Long> {

    @EntityGraph(attributePaths = {"horario", "profissional", "instituicaoServico.servico", "instituicaoServico.instituicao"})
    Optional<ServicoHorario> findComDetalhesById(Long id);

    /** Vagas de uma oferta num período, com filtro opcional de status e de profissional (JPQL portável). */
    @EntityGraph(attributePaths = {"horario", "profissional"})
    @Query("""
            select v from ServicoHorario v
            where v.instituicaoServico.id = :idOferta
              and v.horario.data between :de and :ate
              and (:status is null or v.status = :status)
              and (:idProfissional is null or v.profissional.id = :idProfissional)
            order by v.horario.data, v.horario.horaInicio
            """)
    List<ServicoHorario> buscarPorOferta(@Param("idOferta") Long idOferta,
                                         @Param("de") LocalDate de,
                                         @Param("ate") LocalDate ate,
                                         @Param("status") StatusHorario status,
                                         @Param("idProfissional") Long idProfissional);

    /** Vagas de um profissional num período (validação de choque de horários, RN06.2). */
    @EntityGraph(attributePaths = {"horario"})
    @Query("""
            select v from ServicoHorario v
            where v.profissional.id = :idProfissional
              and v.horario.data between :de and :ate
            """)
    List<ServicoHorario> buscarPorProfissional(@Param("idProfissional") Long idProfissional,
                                               @Param("de") LocalDate de,
                                               @Param("ate") LocalDate ate);

    /** Vagas de uma oferta sem profissional definido (evita duplicar a grade "qualquer profissional"). */
    @EntityGraph(attributePaths = {"horario"})
    @Query("""
            select v from ServicoHorario v
            where v.instituicaoServico.id = :idOferta
              and v.profissional is null
              and v.horario.data between :de and :ate
            """)
    List<ServicoHorario> buscarSemProfissional(@Param("idOferta") Long idOferta,
                                               @Param("de") LocalDate de,
                                               @Param("ate") LocalDate ate);
}
