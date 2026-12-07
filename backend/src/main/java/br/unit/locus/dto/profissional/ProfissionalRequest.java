package br.unit.locus.dto.profissional;

import br.unit.locus.model.enums.TipoVinculo;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ProfissionalRequest(
        @NotNull(message = "Informe a oferta de serviço.") Long idOferta,
        @NotBlank(message = "Informe o nome.") @Size(max = 150) String nome,
        @NotNull(message = "Informe o tipo de vínculo.") TipoVinculo tipoVinculo,
        @Size(max = 50) String registroProfissional,
        /** Opcional: conta de acesso do profissional (passa a ter perfil PROFISSIONAL). */
        Long idUsuario
) { }
