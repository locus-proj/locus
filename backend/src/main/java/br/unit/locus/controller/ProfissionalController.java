package br.unit.locus.controller;

import br.unit.locus.dto.profissional.ProfissionalRequest;
import br.unit.locus.dto.profissional.ProfissionalResponse;
import br.unit.locus.service.ProfissionalService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/profissionais")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('GESTOR','ADMIN')")
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Profissionais", description = "[GESTOR/ADMIN] Estagiários, supervisores e contratados (CDU06)")
public class ProfissionalController {

    private final ProfissionalService service;

    @GetMapping
    @Operation(summary = "Lista profissionais (da instituição do gestor ou de uma oferta)")
    public List<ProfissionalResponse> listar(@RequestParam(required = false) Long idOferta) {
        return service.listar(idOferta);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Cadastra profissional")
    public ProfissionalResponse criar(@Valid @RequestBody ProfissionalRequest req) {
        return service.criar(req);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Atualiza profissional")
    public ProfissionalResponse atualizar(@PathVariable Long id, @Valid @RequestBody ProfissionalRequest req) {
        return service.atualizar(id, req);
    }
}
