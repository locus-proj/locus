package br.unit.locus.controller;

import br.unit.locus.dto.comum.PaginaResponse;
import br.unit.locus.dto.formulario.FormularioRequest;
import br.unit.locus.dto.formulario.FormularioResponse;
import br.unit.locus.dto.formulario.ModeracaoRequest;
import br.unit.locus.model.enums.StatusFormulario;
import br.unit.locus.service.FormularioService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Formulários e moderação", description = "Gestor envia alterações (RF05); admin modera antes de publicar (RF08)")
public class FormularioController {

    private final FormularioService service;

    @PostMapping("/formularios")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('GESTOR')")
    @Operation(summary = "[GESTOR] Envia solicitação de atualização, correção ou novo serviço")
    public FormularioResponse enviar(@Valid @RequestBody FormularioRequest req) {
        return service.enviar(req);
    }

    @GetMapping("/formularios/meus")
    @PreAuthorize("hasRole('GESTOR')")
    @Operation(summary = "[GESTOR] Minhas solicitações e o resultado da moderação")
    public PaginaResponse<FormularioResponse> meus(
            @PageableDefault(size = 20, sort = "dataEnvio", direction = Sort.Direction.DESC) Pageable pageable) {
        return service.meus(pageable);
    }

    @GetMapping("/formularios/{id}")
    @PreAuthorize("hasAnyRole('GESTOR','ADMIN')")
    @Operation(summary = "Detalhe: dados propostos x dados publicados")
    public FormularioResponse detalhar(@PathVariable Long id) {
        return service.detalhar(id);
    }

    @GetMapping("/moderacao")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "[ADMIN] Painel de moderação (abas: PENDENTE, AJUSTE_SOLICITADO, APROVADO, todos)")
    public PaginaResponse<FormularioResponse> listar(
            @RequestParam(required = false) StatusFormulario status,
            @PageableDefault(size = 20, sort = "dataEnvio", direction = Sort.Direction.DESC) Pageable pageable) {
        return service.listar(status, pageable);
    }

    @PatchMapping("/moderacao/{id}/aprovar")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "[ADMIN] Aprovar e publicar")
    public FormularioResponse aprovar(@PathVariable Long id, @Valid @RequestBody(required = false) ModeracaoRequest req) {
        return service.aprovar(id, req == null ? null : req.mensagem());
    }

    @PatchMapping("/moderacao/{id}/rejeitar")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "[ADMIN] Rejeitar (mensagem obrigatória)")
    public FormularioResponse rejeitar(@PathVariable Long id, @Valid @RequestBody ModeracaoRequest req) {
        return service.rejeitar(id, req.mensagem());
    }

    @PatchMapping("/moderacao/{id}/solicitar-ajuste")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "[ADMIN] Devolver para ajustes (mensagem obrigatória)")
    public FormularioResponse solicitarAjuste(@PathVariable Long id, @Valid @RequestBody ModeracaoRequest req) {
        return service.solicitarAjuste(id, req.mensagem());
    }
}
