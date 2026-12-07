package br.unit.locus;

import br.unit.locus.config.VerificacaoProducao;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

import java.util.TimeZone;

@SpringBootApplication
@ConfigurationPropertiesScan
public class LocusApiApplication {

    /** Fuso horário de Brasília (UTC-3), o mesmo de Recife. */
    public static final String FUSO_HORARIO = "America/Sao_Paulo";

    public static void main(String[] args) {
        // Garante que "hoje" e "agora" sejam calculados no horário de Brasília,
        // mesmo que o servidor esteja configurado em UTC.
        TimeZone.setDefault(TimeZone.getTimeZone(FUSO_HORARIO));
        SpringApplication app = new SpringApplication(LocusApiApplication.class);
        app.addListeners(new VerificacaoProducao());
        app.run(args);
    }
}
