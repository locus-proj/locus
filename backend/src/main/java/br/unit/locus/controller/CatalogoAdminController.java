package br.unit.locus.controller;

import br.unit.locus.dto.catalogo.InstituicaoRequest;
import br.unit.locus.dto.catalogo.InstituicaoResponse;
import br.unit.locus.dto.catalogo.OfertaDetalheResponse;
import br.unit.locus.dto.catalogo.OfertaRequest;
import br.unit.locus.dto.catalogo.ServicoRequest;
import br.unit.locus.dto.catalogo.ServicoResponse;
import br.unit.locus.service.CatalogoAdminService;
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
@RequestMapping("/api/v1/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Administração do catálogo", description = "[ADMIN] Instituições, serviços e ofertas (CDU11, RF09)")
public class CatalogoAdminController {

    private final CatalogoAdminService service;

    @GetMapping("/instituicoes")
    @Operation(summary = "Lista instituições")
    public List<InstituicaoResponse> listarInstituicoes() {
        return service.listarInstituicoes();
    }

    @PostMapping("/instituicoes")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Cadastra instituição")
    public InstituicaoResponse criarInstituicao(@Valid @RequestBody InstituicaoRequest req) {
        return service.criarInstituicao(req);
    }

    @PutMapping("/instituicoes/{id}")
    @Operation(summary = "Atualiza instituição")
    public InstituicaoResponse atualizarInstituicao(@PathVariable Long id, @Valid @RequestBody InstituicaoRequest req) {
        return service.atualizarInstituicao(id, req);
    }

    @GetMapping("/servicos")
    @Operation(summary = "Lista o catálogo global de serviços (inclui inativos)")
    public List<ServicoResponse> listarServicos() {
        return service.listarServicos();
    }

    @PostMapping("/servicos")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Cadastra serviço no catálogo global")
    public ServicoResponse criarServico(@Valid @RequestBody ServicoRequest req) {
        return service.criarServico(req);
    }

    @PutMapping("/servicos/{id}")
    @Operation(summary = "Atualiza ou inativa (ativo=false) um serviço")
    public ServicoResponse atualizarServico(@PathVariable Long id, @Valid @RequestBody ServicoRequest req) {
        return service.atualizarServico(id, req);
    }

    @PostMapping("/ofertas")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Vincula um serviço a uma instituição, com custo, público e contato")
    public OfertaDetalheResponse criarOferta(@Valid @RequestBody OfertaRequest req) {
        return service.criarOferta(req);
    }

    @PutMapping("/ofertas/{id}")
    @Operation(summary = "Atualiza ou inativa uma oferta")
    public OfertaDetalheResponse atualizarOferta(@PathVariable Long id, @Valid @RequestBody OfertaRequest req) {
        return service.atualizarOferta(id, req);
    }
}
