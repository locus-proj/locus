package br.unit.locus.mapper;

import br.unit.locus.dto.agenda.VagaResponse;
import br.unit.locus.model.ServicoHorario;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper
public interface AgendaMapper {

    @Mapping(target = "data", source = "horario.data")
    @Mapping(target = "horaInicio", source = "horario.horaInicio")
    @Mapping(target = "horaFim", source = "horario.horaFim")
    @Mapping(target = "idProfissional", source = "profissional.id")
    @Mapping(target = "profissional", source = "profissional.nome")
    @Mapping(target = "tipoVinculo", source = "profissional.tipoVinculo")
    VagaResponse toResponse(ServicoHorario vaga);
}
