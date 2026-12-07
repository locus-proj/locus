package br.unit.locus.mapper;

import br.unit.locus.dto.profissional.ProfissionalResponse;
import br.unit.locus.model.Profissional;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper
public interface ProfissionalMapper {

    @Mapping(target = "idOferta", source = "instituicaoServico.id")
    @Mapping(target = "servico", source = "instituicaoServico.servico.nome")
    @Mapping(target = "idUsuario", source = "usuario.id")
    ProfissionalResponse toResponse(Profissional profissional);
}
