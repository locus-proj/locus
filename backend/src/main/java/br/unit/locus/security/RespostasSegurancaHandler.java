package br.unit.locus.security;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.nio.charset.StandardCharsets;

/**
 * Respostas 401 (sem token / token inválido), 403 (sem permissão) e 429 (muitas tentativas)
 * no mesmo formato JSON (ProblemDetail) dos demais erros da API.
 */
@Component
public class RespostasSegurancaHandler implements AuthenticationEntryPoint, AccessDeniedHandler {

    @Override
    public void commence(HttpServletRequest request, HttpServletResponse response,
                         AuthenticationException ex) throws IOException {
        naoAutenticado(response, "Faça login e envie o token no cabeçalho Authorization (Bearer).");
    }

    @Override
    public void handle(HttpServletRequest request, HttpServletResponse response,
                       AccessDeniedException ex) throws IOException {
        escrever(response, HttpStatus.FORBIDDEN, "Acesso negado", "Você não tem permissão para esta operação.");
    }

    public void naoAutenticado(HttpServletResponse response, String detalhe) throws IOException {
        escrever(response, HttpStatus.UNAUTHORIZED, "Não autenticado", detalhe);
    }

    public void muitasTentativas(HttpServletResponse response, String detalhe) throws IOException {
        escrever(response, HttpStatus.TOO_MANY_REQUESTS, "Muitas tentativas", detalhe);
    }

    private void escrever(HttpServletResponse response, HttpStatus status, String titulo, String detalhe)
            throws IOException {
        response.setStatus(status.value());
        response.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());
        response.getWriter().write("""
                {"type":"about:blank","title":"%s","status":%d,"detail":"%s"}"""
                .formatted(titulo, status.value(), detalhe.replace("\"", "'")));
    }
}
