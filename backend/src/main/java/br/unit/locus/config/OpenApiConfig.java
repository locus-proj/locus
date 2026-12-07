package br.unit.locus.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.info.Info;
import io.swagger.v3.oas.annotations.security.SecurityScheme;
import org.springframework.context.annotation.Configuration;

/**
 * Documentação Swagger/OpenAPI. O esquema "bearerAuth" cria o botão "Authorize",
 * onde se cola o token JWT devolvido pelo login.
 */
@Configuration
@OpenAPIDefinition(info = @Info(
        title = "Locus API",
        version = "v1",
        description = "API do Projeto Locus: agendamento nas clínicas-escola da UNIT-PE. "
                + "Consumida pelo Angular (web) e pelo Flutter (mobile)."))
@SecurityScheme(name = "bearerAuth", type = SecuritySchemeType.HTTP, scheme = "bearer", bearerFormat = "JWT")
public class OpenApiConfig {
}
