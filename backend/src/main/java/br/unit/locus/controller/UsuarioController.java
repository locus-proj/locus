package br.unit.locus.controller;

import br.unit.locus.dto.comum.PaginaResponse;
import br.unit.locus.dto.usuario.AdminAtualizarUsuarioRequest;
import br.unit.locus.dto.usuario.AlterarSenhaRequest;
import br.unit.locus.dto.usuario.AtualizarPerfilRequest;
import br.unit.locus.dto.usuario.UsuarioResponse;
import br.unit.locus.service.UsuarioService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/usuarios")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Usuários", description = "Perfil do usuário logado e administração de contas")
public class UsuarioController {

    private final UsuarioService usuarioService;

    @PutMapping("/me")
    @Operation(summary = "Editar Perfil: nome, telefone e tipo de usuário")
    public UsuarioResponse atualizarPerfil(@Valid @RequestBody AtualizarPerfilRequest req) {
        return usuarioService.atualizarPerfil(req);
    }

    @PutMapping("/me/senha")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Alterar senha (contas com login por e-mail)")
    public void alterarSenha(@Valid @RequestBody AlterarSenhaRequest req) {
        usuarioService.alterarSenha(req);
    }

    @DeleteMapping("/me")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Excluir minha conta (LGPD): anonimiza os dados e cancela consultas futuras")
    public void excluirMinhaConta() {
        usuarioService.excluirMinhaConta();
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "[ADMIN] Lista os usuários")
    public PaginaResponse<UsuarioResponse> listar(@PageableDefault(size = 20, sort = "nome") Pageable pageable) {
        return usuarioService.listar(pageable);
    }

    @PatchMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "[ADMIN] Define perfil, instituição do gestor e bloqueio da conta")
    public UsuarioResponse atualizar(@PathVariable Long id, @Valid @RequestBody AdminAtualizarUsuarioRequest req) {
        return usuarioService.atualizarComoAdmin(id, req);
    }
}
