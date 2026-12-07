package br.unit.locus.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;

/** Habilita métodos @Async: o envio de e-mails acontece em segundo plano e não atrasa a resposta da API. */
@Configuration
@EnableAsync
public class AsyncConfig {
}
