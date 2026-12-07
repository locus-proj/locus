package br.unit.locus.exception;

/** Login recusado (HTTP 401). A mensagem é genérica de propósito: não revela se o e-mail existe. */
public class CredenciaisInvalidasException extends RuntimeException {
    public CredenciaisInvalidasException(String mensagem) {
        super(mensagem);
    }
}
