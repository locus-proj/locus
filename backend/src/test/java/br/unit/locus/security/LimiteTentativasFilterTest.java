package br.unit.locus.security;

import jakarta.servlet.FilterChain;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;

import static org.assertj.core.api.Assertions.assertThat;

class LimiteTentativasFilterTest {

    private MockHttpServletResponse chamar(LimiteTentativasFilter filtro, String ip, String metodo, String rota) throws Exception {
        MockHttpServletRequest req = new MockHttpServletRequest(metodo, rota);
        req.setRemoteAddr(ip);
        MockHttpServletResponse resp = new MockHttpServletResponse();
        FilterChain chain = new MockFilterChain();
        filtro.doFilter(req, resp, chain);
        return resp;
    }

    @Test
    void bloqueiaApos10LoginsPorMinutoNoMesmoIp() throws Exception {
        var filtro = new LimiteTentativasFilter(new RespostasSegurancaHandler());
        for (int i = 0; i < 10; i++) {
            assertThat(chamar(filtro, "1.1.1.1", "POST", "/api/v1/auth/login").getStatus()).isEqualTo(200);
        }
        MockHttpServletResponse bloqueada = chamar(filtro, "1.1.1.1", "POST", "/api/v1/auth/login");
        assertThat(bloqueada.getStatus()).isEqualTo(429);
        assertThat(bloqueada.getHeader("Retry-After")).isNotBlank();
        assertThat(bloqueada.getContentAsString()).contains("Muitas tentativas");
        // Outro IP e outras rotas não são afetados
        assertThat(chamar(filtro, "2.2.2.2", "POST", "/api/v1/auth/login").getStatus()).isEqualTo(200);
        assertThat(chamar(filtro, "1.1.1.1", "GET", "/api/v1/servicos").getStatus()).isEqualTo(200);
    }

    @Test
    void liberaDepoisDaJanela() throws Exception {
        Instant inicio = Instant.parse("2030-01-01T10:00:00Z");
        var relogio = new Clock() {
            Instant agora = inicio;
            public java.time.ZoneId getZone() { return ZoneOffset.UTC; }
            public Clock withZone(java.time.ZoneId z) { return this; }
            public Instant instant() { return agora; }
        };
        var filtro = new LimiteTentativasFilter(new RespostasSegurancaHandler(), relogio);
        for (int i = 0; i < 5; i++) {
            chamar(filtro, "3.3.3.3", "POST", "/api/v1/auth/esqueci-senha");
        }
        assertThat(chamar(filtro, "3.3.3.3", "POST", "/api/v1/auth/esqueci-senha").getStatus()).isEqualTo(429);
        relogio.agora = inicio.plus(Duration.ofMinutes(16));
        assertThat(chamar(filtro, "3.3.3.3", "POST", "/api/v1/auth/esqueci-senha").getStatus()).isEqualTo(200);
    }
}
