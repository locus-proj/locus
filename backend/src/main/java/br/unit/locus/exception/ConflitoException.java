package br.unit.locus.exception;

/** Conflito com o estado atual dos dados (HTTP 409). Ex.: e-mail já cadastrado, horário já reservado. */
public class ConflitoException extends RuntimeException {
    public ConflitoException(String mensagem) {
        super(mensagem);
    }
}
