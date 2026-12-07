package br.unit.locus.mapper;

import br.unit.locus.dto.catalogo.InstituicaoResponse;
import br.unit.locus.dto.catalogo.OfertaDetalheResponse;
import br.unit.locus.dto.catalogo.OfertaResumoResponse;
import br.unit.locus.dto.catalogo.ServicoResponse;
import br.unit.locus.model.Instituicao;
import br.unit.locus.model.InstituicaoServico;
import br.unit.locus.model.Servico;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper
public interface CatalogoMapper {

    InstituicaoResponse toResponse(Instituicao instituicao);

    ServicoResponse toResponse(Servico servico);

    @Mapping(target = "idServico", source = "servico.id")
    @Mapping(target = "nome", source = "servico.nome")
    @Mapping(target = "categoria", source = "servico.categoria")
    @Mapping(target = "instituicao", source = "instituicao.nome")
    OfertaResumoResponse toResumo(InstituicaoServico oferta);

    @Mapping(target = "idServico", source = "servico.id")
    @Mapping(target = "nome", source = "servico.nome")
    @Mapping(target = "categoria", source = "servico.categoria")
    @Mapping(target = "descricao", source = "servico.descricao")
    OfertaDetalheResponse toDetalhe(InstituicaoServico oferta);
}
