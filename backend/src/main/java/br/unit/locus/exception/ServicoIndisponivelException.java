package br.unit.locus.exception;

/** Serviço externo necessário à operação está fora do ar (HTTP 503). Ex.: Microsoft para o login institucional. */
public class ServicoIndisponivelException extends RuntimeException {
    public ServicoIndisponivelException(String mensagem) {
        super(mensagem);
    }
}
