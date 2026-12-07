package br.unit.locus.dto.profissional;

import br.unit.locus.model.enums.TipoVinculo;

public record ProfissionalResponse(
        Long id,
        String nome,
        TipoVinculo tipoVinculo,
        String registroProfissional,
        Long idOferta,
        String servico,
        Long idUsuario
) { }
