package br.unit.locus.dto.comum;

import org.springframework.data.domain.Page;

import java.util.List;
import java.util.function.Function;

/** Formato padrão das listagens paginadas (estável para Angular e Flutter). */
public record PaginaResponse<T>(
        List<T> conteudo,
        int pagina,
        int tamanho,
        long totalElementos,
        int totalPaginas
) {
    public static <E, T> PaginaResponse<T> de(Page<E> page, Function<E, T> conversor) {
        return new PaginaResponse<>(
                page.getContent().stream().map(conversor).toList(),
                page.getNumber(),
                page.getSize(),
                page.getTotalElements(),
                page.getTotalPages());
    }
}
