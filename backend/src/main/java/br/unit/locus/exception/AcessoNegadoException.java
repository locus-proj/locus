package br.unit.locus.exception;

/** Usuário autenticado sem permissão sobre o recurso (HTTP 403). Ex.: gestor de outra instituição. */
public class AcessoNegadoException extends RuntimeException {
    public AcessoNegadoException(String mensagem) {
        super(mensagem);
    }
}
