package br.unit.locus.dto.agendamento;

import br.unit.locus.model.enums.CategoriaServico;
import br.unit.locus.model.enums.StatusAgendamento;
import br.unit.locus.model.enums.TipoUsuario;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

/** Usado em "Meus Agendamentos" (paciente) e no painel do gestor/profissional (RF07). */
public record AgendamentoResponse(
        Long id,
        StatusAgendamento status,
        LocalDateTime dataSolicitacao,
        String observacoes,
        String motivo,
        Long idVaga,
        LocalDate data,
        LocalTime horaInicio,
        LocalTime horaFim,
        Long idOferta,
        String servico,
        CategoriaServico categoria,
        String instituicao,
        String profissional,
        Long idPaciente,
        String paciente,
        String emailPaciente,
        String telefonePaciente,
        TipoUsuario tipoPaciente
) { }
