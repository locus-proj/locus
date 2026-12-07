package br.unit.locus.dto.usuario;

import br.unit.locus.model.enums.Perfil;
import br.unit.locus.model.enums.ProvedorAuth;
import br.unit.locus.model.enums.TipoUsuario;

import java.time.LocalDateTime;

public record UsuarioResponse(
        Long id,
        String nome,
        String email,
        String telefone,
        TipoUsuario tipoUsuario,
        Perfil perfil,
        ProvedorAuth provedorAuth,
        Long idInstituicao,
        boolean ativo,
        boolean institucional,
        LocalDateTime dataCadastro
) { }
