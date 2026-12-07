package br.unit.locus.dto.formulario;

import br.unit.locus.model.enums.StatusFormulario;
import br.unit.locus.model.enums.TipoSolicitacao;

import java.time.LocalDateTime;
import java.util.Map;

/** "dadosPropostos" x "dadosAtuais": a comparação exibida na tela de moderação do protótipo. */
public record FormularioResponse(
        Long id,
        TipoSolicitacao tipoSolicitacao,
        StatusFormulario status,
        String instituicao,
        String autor,
        LocalDateTime dataEnvio,
        String mensagemModeracao,
        Map<String, Object> dadosPropostos,
        Map<String, Object> dadosAtuais
) { }
