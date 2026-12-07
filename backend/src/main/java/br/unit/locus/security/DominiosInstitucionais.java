package br.unit.locus.security;

import br.unit.locus.config.LocusProperties;
import br.unit.locus.model.enums.TipoUsuario;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;

/**
 * Domínios de e-mail da instituição (ex.: souunit.com.br → ALUNO).
 * Configurado em locus.institucional.dominios ou na variável LOCUS_DOMINIOS_INSTITUCIONAIS.
 */
@Component
public class DominiosInstitucionais {

    private final Map<String, TipoUsuario> dominios = new LinkedHashMap<>();

    @Autowired
    public DominiosInstitucionais(LocusProperties props) {
        this(props.institucional().dominios());
    }

    public DominiosInstitucionais(List<String> configuracao) {
        for (String item : configuracao) {
            if (item == null || item.isBlank()) {
                continue;
            }
            String[] partes = item.trim().split(":");
            TipoUsuario tipo = partes.length > 1 ? TipoUsuario.valueOf(partes[1].trim().toUpperCase(Locale.ROOT))
                    : TipoUsuario.ALUNO;
            dominios.put(partes[0].trim().toLowerCase(Locale.ROOT), tipo);
        }
    }

    public List<String> lista() {
        return List.copyOf(dominios.keySet());
    }

    public boolean habilitado() {
        return !dominios.isEmpty();
    }

    /** Domínio do e-mail, em minúsculas (ex.: "souunit.com.br"). */
    public static String dominioDe(String email) {
        if (email == null || !email.contains("@")) {
            return "";
        }
        return email.substring(email.lastIndexOf('@') + 1).trim().toLowerCase(Locale.ROOT);
    }

    public boolean ehInstitucional(String email) {
        return dominios.containsKey(dominioDe(email));
    }

    public boolean ehDominioInstitucional(String dominio) {
        return dominio != null && dominios.containsKey(dominio.toLowerCase(Locale.ROOT));
    }

    public Optional<TipoUsuario> tipoDe(String email) {
        return Optional.ofNullable(dominios.get(dominioDe(email)));
    }
}
