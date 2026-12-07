package br.unit.locus.service;

import br.unit.locus.config.LocusProperties;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.event.TransactionalEventListener;

/**
 * Envio de e-mails em segundo plano (@Async).
 * Em desenvolvimento os e-mails chegam no Mailpit (http://localhost:8025).
 * Sem servidor de e-mail configurado, o conteúdo é apenas registrado no log.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class NotificacaoService {

    private final ObjectProvider<JavaMailSender> mailSender;
    private final LocusProperties props;

    @Async
    @TransactionalEventListener(fallbackExecution = true)
    public void enviar(EmailEvento evento) {
        JavaMailSender sender = mailSender.getIfAvailable();
        if (sender == null) {
            log.info("[E-MAIL NÃO ENVIADO - sem servidor configurado] Para: {} | Assunto: {}\n{}",
                    evento.para(), evento.assunto(), evento.corpo());
            return;
        }
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setFrom(props.email().remetente());
            msg.setTo(evento.para());
            msg.setSubject("[Locus] " + evento.assunto());
            msg.setText(evento.corpo());
            sender.send(msg);
            log.debug("E-mail enviado para {}: {}", evento.para(), evento.assunto());
        } catch (Exception ex) {
            // Falha de e-mail nunca desfaz a operação principal (ex.: o agendamento continua confirmado)
            log.warn("Falha ao enviar e-mail para {}: {}", evento.para(), ex.getMessage());
        }
    }
}
