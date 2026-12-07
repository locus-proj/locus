package br.unit.locus.config;

import br.unit.locus.model.enums.ProvedorAuth;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;

import java.util.List;

/**
 * Configurações próprias do Locus, lidas do bloco "locus:" dos arquivos application*.yaml.
 */
@ConfigurationProperties(prefix = "locus")
public record LocusProperties(
        @DefaultValue("http://localhost:4200") String frontendUrl,
        @DefaultValue("false") boolean cargaInicial,
        @DefaultValue Cors cors,
        @DefaultValue Jwt jwt,
        @DefaultValue Social social,
        @DefaultValue Institucional institucional,
        @DefaultValue AdminInicial adminInicial,
        @DefaultValue LimiteTentativas limiteTentativas,
        @DefaultValue Email email,
        @DefaultValue RecuperacaoSenha recuperacaoSenha
) {
    public record Cors(@DefaultValue("http://localhost:4200") List<String> allowedOrigins) { }

    public record Jwt(String secret, @DefaultValue("120") long expiracaoMinutos) { }

    public record Social(@DefaultValue List<String> googleClientIds, String microsoftClientId) { }

    /**
     * Login institucional (ex.: alunos @souunit.com.br).
     *
     * @param provedor          quem autentica as contas institucionais (a UNIT usa Microsoft 365)
     * @param dominios          "dominio:TIPO_USUARIO", ex.: "souunit.com.br:ALUNO"
     * @param microsoftTenantId ID do tenant Microsoft da instituição. Vazio = descoberto automaticamente pelo domínio
     */
    public record Institucional(
            @DefaultValue("MICROSOFT") ProvedorAuth provedor,
            @DefaultValue("souunit.com.br:ALUNO") List<String> dominios,
            String microsoftTenantId) { }

    /** Primeiro administrador, criado/promovido ao iniciar a aplicação (necessário em produção). */
    public record AdminInicial(String email, String senha, @DefaultValue("Administrador Locus") String nome) { }

    /** Proteção contra força bruta e abuso nas rotas de login, cadastro e recuperação de senha. */
    public record LimiteTentativas(@DefaultValue("true") boolean habilitado) { }

    public record Email(@DefaultValue("nao-responda@locus.unit.br") String remetente) { }

    public record RecuperacaoSenha(@DefaultValue("30") long validadeMinutos) { }
}
