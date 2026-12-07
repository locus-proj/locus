package br.unit.locus.controller;

import br.unit.locus.dto.agenda.GerarAgendaRequest;
import br.unit.locus.dto.agenda.PreviaAgendaResponse;
import br.unit.locus.dto.agenda.VagaResponse;
import br.unit.locus.model.enums.StatusHorario;
import br.unit.locus.service.AgendaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/v1/agenda")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('GESTOR','ADMIN')")
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Agenda", description = "[GESTOR/ADMIN] Geração da grade de horários e gestão das vagas (CDU06, RF06)")
public class AgendaController {

    private final AgendaService service;

    @PostMapping("/previa")
    @Operation(summary = "Mostra os horários que seriam criados, sem gravar (conferência)")
    public PreviaAgendaResponse previa(@Valid @RequestBody GerarAgendaRequest req) {
        return service.previa(req);
    }

    @PostMapping("/lote")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Gera e grava a grade de horários em lote")
    public List<VagaResponse> gerar(@Valid @RequestBody GerarAgendaRequest req) {
        return service.gerar(req);
    }

    @GetMapping("/vagas")
    @Operation(summary = "Lista as vagas de um serviço (todos os status)")
    public List<VagaResponse> listar(@RequestParam Long idOferta,
                                     @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate de,
                                     @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate ate,
                                     @RequestParam(required = false) StatusHorario status) {
        return service.listar(idOferta, de, ate, status);
    }

    @PatchMapping("/vagas/{id}/bloquear")
    @Operation(summary = "Bloqueia uma vaga (ex.: feriado)")
    public VagaResponse bloquear(@PathVariable Long id) {
        return service.bloquear(id);
    }

    @PatchMapping("/vagas/{id}/liberar")
    @Operation(summary = "Libera uma vaga bloqueada")
    public VagaResponse liberar(@PathVariable Long id) {
        return service.liberar(id);
    }

    @DeleteMapping("/vagas/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Exclui uma vaga sem agendamento ativo (RN06.3)")
    public void excluir(@PathVariable Long id) {
        service.excluir(id);
    }
}
