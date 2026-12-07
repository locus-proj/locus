package br.unit.locus.dto.formulario;

import jakarta.validation.constraints.Size;

/** Mensagem para o responsável (obrigatória ao rejeitar ou pedir ajustes). */
public record ModeracaoRequest(@Size(max = 1000) String mensagem) { }
