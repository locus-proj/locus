package br.unit.locus.mapper;

import br.unit.locus.dto.agendamento.AgendamentoResponse;
import br.unit.locus.model.Agendamento;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper
public interface AgendamentoMapper {

    @Mapping(target = "idVaga", source = "servicoHorario.id")
    @Mapping(target = "data", source = "servicoHorario.horario.data")
    @Mapping(target = "horaInicio", source = "servicoHorario.horario.horaInicio")
    @Mapping(target = "horaFim", source = "servicoHorario.horario.horaFim")
    @Mapping(target = "idOferta", source = "servicoHorario.instituicaoServico.id")
    @Mapping(target = "servico", source = "servicoHorario.instituicaoServico.servico.nome")
    @Mapping(target = "categoria", source = "servicoHorario.instituicaoServico.servico.categoria")
    @Mapping(target = "instituicao", source = "servicoHorario.instituicaoServico.instituicao.nome")
    @Mapping(target = "profissional", source = "servicoHorario.profissional.nome")
    @Mapping(target = "idPaciente", source = "usuario.id")
    @Mapping(target = "paciente", source = "usuario.nome")
    @Mapping(target = "emailPaciente", source = "usuario.email")
    @Mapping(target = "telefonePaciente", source = "usuario.telefone")
    @Mapping(target = "tipoPaciente", source = "usuario.tipoUsuario")
    AgendamentoResponse toResponse(Agendamento agendamento);
}
