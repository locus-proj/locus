package br.unit.locus.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Clock;
import java.time.Duration;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Limita tentativas por endereço IP nas rotas sensíveis (força bruta de senha, cadastro em massa,
 * disparo de e-mails de "esqueci minha senha"). Ao exceder, responde 429 com o cabeçalho Retry-After.
 * Em produção, atrás do proxy HTTPS, o IP real vem do X-Forwarded-For (server.forward-headers-strategy=native).
 * Contagem em memória: suficiente para uma instância da API.
 */
public class LimiteTentativasFilter extends OncePerRequestFilter {

    record Regra(int maximo, Duration janela) { }

    static final Map<String, Regra> REGRAS = Map.of(
            "/api/v1/auth/login", new Regra(10, Duration.ofMinutes(1)),
            "/api/v1/auth/google", new Regra(20, Duration.ofMinutes(1)),
            "/api/v1/auth/microsoft", new Regra(20, Duration.ofMinutes(1)),
            "/api/v1/auth/institucional", new Regra(20, Duration.ofMinutes(1)),
            "/api/v1/auth/cadastro", new Regra(10, Duration.ofHours(1)),
            "/api/v1/auth/esqueci-senha", new Regra(5, Duration.ofMinutes(15)),
            "/api/v1/auth/redefinir-senha", new Regra(10, Duration.ofMinutes(15)));

    private static final int LIMPEZA_A_CADA = 500;
    private static final int MAXIMO_CHAVES = 100_000;

    private final RespostasSegurancaHandler respostas;
    private final Clock relogio;
    private final Map<String, Deque<Long>> tentativas = new ConcurrentHashMap<>();
    private final AtomicInteger contador = new AtomicInteger();

    public LimiteTentativasFilter(RespostasSegurancaHandler respostas) {
        this(respostas, Clock.systemUTC());
    }

    LimiteTentativasFilter(RespostasSegurancaHandler respostas, Clock relogio) {
        this.respostas = respostas;
        this.relogio = relogio;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return !"POST".equalsIgnoreCase(request.getMethod()) || !REGRAS.containsKey(request.getRequestURI());
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        Regra regra = REGRAS.get(request.getRequestURI());
        long agora = relogio.millis();
        long inicioJanela = agora - regra.janela().toMillis();
        String chave = request.getRemoteAddr() + "|" + request.getRequestURI();
        Deque<Long> registros = tentativas.computeIfAbsent(chave, k -> new ArrayDeque<>());
        long esperarSegundos = 0;
        synchronized (registros) {
            while (!registros.isEmpty() && registros.peekFirst() <= inicioJanela) {
                registros.pollFirst();
            }
            if (registros.size() >= regra.maximo()) {
                esperarSegundos = Math.max(1, (registros.peekFirst() + regra.janela().toMillis() - agora) / 1000);
            } else {
                registros.addLast(agora);
            }
        }
        limparDeVezEmQuando(agora);
        if (esperarSegundos > 0) {
            response.setHeader("Retry-After", String.valueOf(esperarSegundos));
            respostas.muitasTentativas(response, "Muitas tentativas. Aguarde " + esperarSegundos + " segundos e tente novamente.");
            return;
        }
        chain.doFilter(request, response);
    }

    private void limparDeVezEmQuando(long agora) {
        if (contador.incrementAndGet() % LIMPEZA_A_CADA != 0) {
            return;
        }
        if (tentativas.size() > MAXIMO_CHAVES) {
            tentativas.clear();
            return;
        }
        long maiorJanela = REGRAS.values().stream().mapToLong(r -> r.janela().toMillis()).max().orElse(0);
        tentativas.entrySet().removeIf(e -> {
            synchronized (e.getValue()) {
                Long ultimo = e.getValue().peekLast();
                return ultimo == null || ultimo <= agora - maiorJanela;
            }
        });
    }
}
