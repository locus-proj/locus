package br.unit.locus.controller;

import br.unit.locus.dto.agendamento.AgendamentoResponse;
import br.unit.locus.dto.agendamento.ComparecimentoRequest;
import br.unit.locus.dto.agendamento.MotivoRequest;
import br.unit.locus.dto.agendamento.ReagendarRequest;
import br.unit.locus.dto.agendamento.RecusaRequest;
import br.unit.locus.dto.agendamento.SolicitarAgendamentoRequest;
import br.unit.locus.dto.comum.PaginaResponse;
import br.unit.locus.model.enums.StatusAgendamento;
import br.unit.locus.service.AgendamentoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/v1/agendamentos")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Agendamentos", description = "Solicitação, acompanhamento, aprovação e comparecimento")
public class AgendamentoController {

    private final AgendamentoService service;

    // ---------------- Paciente ----------------

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Solicita agendamento numa vaga livre (fica PENDENTE até a clínica aprovar)")
    public AgendamentoResponse solicitar(@Valid @RequestBody SolicitarAgendamentoRequest req) {
        return service.solicitar(req);
    }

    @GetMapping("/meus")
    @Operation(summary = "Meus Agendamentos (histórico completo, mais recentes primeiro)")
    public PaginaResponse<AgendamentoResponse> meus(
            @RequestParam(required = false) StatusAgendamento status,
            @PageableDefault(size = 20, sort = "dataSolicitacao", direction = Sort.Direction.DESC) Pageable pageable) {
        return service.meus(status, pageable);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Detalhe de um agendamento (paciente dono, profissional responsável ou gestão)")
    public AgendamentoResponse detalhar(@PathVariable Long id) {
        return service.detalhar(id);
    }

    @PatchMapping("/{id}/cancelar")
    @Operation(summary = "Cancela (somente consultas futuras) e libera a vaga")
    public AgendamentoResponse cancelar(@PathVariable Long id, @Valid @RequestBody(required = false) MotivoRequest req) {
        return service.cancelar(id, req == null ? null : req.motivo());
    }

    @PatchMapping("/{id}/reagendar")
    @Operation(summary = "Troca para outra vaga do mesmo serviço")
    public AgendamentoResponse reagendar(@PathVariable Long id, @Valid @RequestBody ReagendarRequest req) {
        return service.reagendar(id, req.idNovaVaga());
    }

    // ---------------- Gestão / profissional ----------------

    @GetMapping("/painel")
    @PreAuthorize("hasAnyRole('GESTOR','PROFISSIONAL','ADMIN')")
    @Operation(summary = "Painel de agendamentos recebidos (padrão: hoje), com filtros (RF07)")
    public PaginaResponse<AgendamentoResponse> painel(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate de,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate ate,
            @RequestParam(required = false) Long idOferta,
            @RequestParam(required = false) Long idProfissional,
            @RequestParam(required = false) StatusAgendamento status,
            @PageableDefault(size = 50) Pageable pageable) {
        return service.painel(de, ate, idOferta, idProfissional, status, pageable);
    }

    @PatchMapping("/{id}/confirmar")
    @PreAuthorize("hasAnyRole('GESTOR','ADMIN')")
    @Operation(summary = "Aprova a solicitação (PENDENTE → CONFIRMADO) e avisa o paciente por e-mail")
    public AgendamentoResponse confirmar(@PathVariable Long id) {
        return service.confirmar(id);
    }

    @PatchMapping("/{id}/recusar")
    @PreAuthorize("hasAnyRole('GESTOR','ADMIN')")
    @Operation(summary = "Recusa com motivo (PENDENTE → RECUSADO) e libera a vaga")
    public AgendamentoResponse recusar(@PathVariable Long id, @Valid @RequestBody RecusaRequest req) {
        return service.recusar(id, req.motivo());
    }

    @PatchMapping("/{id}/comparecimento")
    @PreAuthorize("hasAnyRole('GESTOR','PROFISSIONAL','ADMIN')")
    @Operation(summary = "Registra comparecimento ou falta (CDU08)")
    public AgendamentoResponse comparecimento(@PathVariable Long id, @Valid @RequestBody ComparecimentoRequest req) {
        return service.registrarComparecimento(id, req.compareceu());
    }
}
