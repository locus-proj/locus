package br.unit.locus.controller;

import br.unit.locus.dto.agenda.VagaResponse;
import br.unit.locus.dto.catalogo.OfertaDetalheResponse;
import br.unit.locus.dto.catalogo.OfertaResumoResponse;
import br.unit.locus.dto.comum.PaginaResponse;
import br.unit.locus.dto.profissional.ProfissionalResponse;
import br.unit.locus.model.enums.CategoriaServico;
import br.unit.locus.model.enums.TipoCusto;
import br.unit.locus.service.ServicoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

/** Catálogo público (sem login), consumido pelo Angular (web) e pelo Flutter (mobile). */
@RestController
@RequestMapping("/api/v1/servicos")
@RequiredArgsConstructor
@Tag(name = "Serviços (público)", description = "Catálogo das clínicas-escola: filtros, ficha e horários livres")
public class ServicoController {

    private final ServicoService servicoService;

    @GetMapping
    @Operation(summary = "Lista serviços com filtros combináveis por categoria, custo e nome (RF01)")
    public PaginaResponse<OfertaResumoResponse> listar(
            @RequestParam(required = false) List<CategoriaServico> categoria,
            @RequestParam(required = false) List<TipoCusto> tipoCusto,
            @RequestParam(required = false) String busca,
            @PageableDefault(size = 12) Pageable pageable) {
        return servicoService.listar(categoria, tipoCusto, busca, pageable);
    }

    @GetMapping("/{idOferta}")
    @Operation(summary = "Ficha completa do serviço (RF02)")
    public OfertaDetalheResponse detalhar(@PathVariable Long idOferta) {
        return servicoService.detalhar(idOferta);
    }

    @GetMapping("/{idOferta}/profissionais")
    @Operation(summary = "Profissionais que atendem neste serviço")
    public List<ProfissionalResponse> profissionais(@PathVariable Long idOferta) {
        return servicoService.profissionais(idOferta);
    }

    @GetMapping("/{idOferta}/vagas")
    @Operation(summary = "Horários livres para agendamento (padrão: próximos 30 dias)")
    public List<VagaResponse> vagas(@PathVariable Long idOferta,
                                    @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate de,
                                    @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate ate,
                                    @RequestParam(required = false) Long idProfissional) {
        return servicoService.vagasDisponiveis(idOferta, de, ate, idProfissional);
    }
}
