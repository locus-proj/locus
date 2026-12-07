package br.unit.locus.exception;

/** Violação de uma regra de negócio (HTTP 422). Ex.: "Agendamentos passados não podem ser cancelados". */
public class RegraNegocioException extends RuntimeException {
    public RegraNegocioException(String mensagem) {
        super(mensagem);
    }
}
