package br.unit.locus.mapper;

import br.unit.locus.dto.usuario.UsuarioResponse;
import br.unit.locus.model.Usuario;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

/** MapStruct gera a implementação desta interface na compilação (target/generated-sources). */
@Mapper
public interface UsuarioMapper {

    @Mapping(target = "idInstituicao", source = "instituicao.id")
    UsuarioResponse toResponse(Usuario usuario);
}
