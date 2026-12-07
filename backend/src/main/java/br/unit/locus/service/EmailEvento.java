package br.unit.locus.service;

/**
 * Pedido de envio de e-mail. Os Services publicam este evento e o NotificacaoService envia
 * somente DEPOIS que a transação foi gravada no banco (se a operação falhar, nenhum e-mail sai).
 */
public record EmailEvento(String para, String assunto, String corpo) { }
