package br.unit.locus;

import br.unit.locus.repository.UsuarioRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.web.client.RestClient;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Teste de integração ponta a ponta: sobe a API inteira numa porta aleatória,
 * com PostgreSQL real do Testcontainers (Docker precisa estar aberto).
 * Percorre o fluxo principal: catálogo → agenda → agendamento → aprovação → painel.
 */
@Import(TestcontainersConfiguration.class)
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = {
        "locus.admin-inicial.email=admin@teste.dev",
        "locus.admin-inicial.senha=Admin@123456789"})
@ActiveProfiles("test")
class ApiIntegrationTest {

    @LocalServerPort
    int porta;

    @Autowired
    UsuarioRepository usuarioRepository;

    private RestClient http() {
        return RestClient.builder()
                .baseUrl("http://localhost:" + porta + "/api/v1")
                .defaultStatusHandler(status -> true, (req, res) -> { })   // não lança exceção em 4xx: o teste confere o status
                .build();
    }

    @SuppressWarnings("unchecked")
    private ResponseEntity<Map<String, Object>> chamar(String metodo, String rota, String token, Object corpo) {
        RestClient.RequestBodySpec req = http().method(org.springframework.http.HttpMethod.valueOf(metodo)).uri(rota)
                .contentType(MediaType.APPLICATION_JSON);
        if (token != null) {
            req = req.header("Authorization", "Bearer " + token);
        }
        if (corpo != null) {
            req = req.body(corpo);
        }
        return (ResponseEntity<Map<String, Object>>) (ResponseEntity<?>) req.retrieve().toEntity(Map.class);
    }

    private String login(String email, String senha) {
        var r = chamar("POST", "/auth/login", null, Map.of("email", email, "senha", senha));
        assertThat(r.getStatusCode()).isEqualTo(HttpStatus.OK);
        return (String) r.getBody().get("accessToken");
    }

    @Test
    @SuppressWarnings("unchecked")
    void fluxoCompletoDeAgendamento() {
        // ADMIN criado pelo AdminInicialRunner (LOCUS_ADMIN_EMAIL / LOCUS_ADMIN_SENHA)
        String tokenAdmin = login("admin@teste.dev", "Admin@123456789");

        // Sem token → 401
        assertThat(chamar("GET", "/agendamentos/meus", null, null).getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);

        // Catálogo: instituição, serviço e oferta
        var inst = chamar("POST", "/admin/instituicoes", tokenAdmin, Map.of("nome", "UNIT-PE", "endereco", "Recife - PE"));
        assertThat(inst.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        Number idInst = (Number) inst.getBody().get("id");
        var serv = chamar("POST", "/admin/servicos", tokenAdmin, Map.of("nome", "Psicoterapia", "categoria", "PSICOLOGIA"));
        Number idServ = (Number) serv.getBody().get("id");
        var oferta = chamar("POST", "/admin/ofertas", tokenAdmin,
                Map.of("idInstituicao", idInst, "idServico", idServ, "tipoCusto", "GRATUITO"));
        assertThat(oferta.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        Number idOferta = (Number) oferta.getBody().get("id");

        // Regra de negócio: gratuito com valor → 422
        var invalida = chamar("PUT", "/admin/ofertas/" + idOferta, tokenAdmin,
                Map.of("idInstituicao", idInst, "idServico", idServ, "tipoCusto", "GRATUITO", "valor", 10));
        assertThat(invalida.getStatusCode()).isEqualTo(HttpStatus.UNPROCESSABLE_CONTENT);

        // Gestor: cadastro público + promoção pelo admin
        var gestor = chamar("POST", "/auth/cadastro", null, Map.of("nome", "Gestor", "email", "gestor@teste.dev",
                "tipoUsuario", "FUNCIONARIO", "senha", "Gestor@123", "aceiteTermos", true));
        Number idGestor = (Number) ((Map<String, Object>) gestor.getBody().get("usuario")).get("id");
        chamar("PATCH", "/usuarios/" + idGestor, tokenAdmin, Map.of("perfil", "GESTOR", "idInstituicao", idInst, "ativo", true));
        String tokenGestor = login("gestor@teste.dev", "Gestor@123");

        // Agenda em lote: próxima segunda e quarta, 08h-09h, 60 min
        LocalDate inicio = LocalDate.now().plusDays(7);
        var lote = http().post().uri("/agenda/lote").header("Authorization", "Bearer " + tokenGestor)
                .contentType(MediaType.APPLICATION_JSON)
                .body(Map.of("idOferta", idOferta, "dataInicio", inicio.toString(), "dataFim", inicio.plusDays(6).toString(),
                        "diasSemana", List.of(DayOfWeek.MONDAY.name(), DayOfWeek.WEDNESDAY.name()),
                        "horaPrimeiraConsulta", "08:00", "horaUltimaConsulta", "09:00", "duracaoMinutos", 60))
                .retrieve().toEntity(List.class);
        assertThat(lote.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        assertThat(lote.getBody()).hasSize(4);

        // Paciente: vê vagas sem login e solicita
        List<Map<String, Object>> vagas = http().get().uri("/servicos/" + idOferta + "/vagas?ate=" + inicio.plusDays(10))
                .retrieve().body(List.class);
        assertThat(vagas).hasSize(4);
        Number idVaga = (Number) vagas.getFirst().get("id");
        String tokenPaciente = (String) chamar("POST", "/auth/cadastro", null, Map.of("nome", "Paciente",
                "email", "paciente@teste.dev", "tipoUsuario", "ALUNO", "senha", "Paciente@123", "aceiteTermos", true))
                .getBody().get("accessToken");
        var ag = chamar("POST", "/agendamentos", tokenPaciente, Map.of("idVaga", idVaga, "observacoes", "primeira vez"));
        assertThat(ag.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        assertThat(ag.getBody().get("status")).isEqualTo("PENDENTE");
        Number idAg = (Number) ag.getBody().get("id");

        // A mesma vaga não pode ser reservada de novo
        assertThat(chamar("POST", "/agendamentos", tokenPaciente, Map.of("idVaga", idVaga)).getStatusCode())
                .isEqualTo(HttpStatus.UNPROCESSABLE_CONTENT);

        // Paciente não aprova; gestor aprova
        assertThat(chamar("PATCH", "/agendamentos/" + idAg + "/confirmar", tokenPaciente, null).getStatusCode())
                .isEqualTo(HttpStatus.FORBIDDEN);
        var conf = chamar("PATCH", "/agendamentos/" + idAg + "/confirmar", tokenGestor, null);
        assertThat(conf.getBody().get("status")).isEqualTo("CONFIRMADO");

        // Painel do gestor no dia da consulta
        String dia = (String) ag.getBody().get("data");
        var painel = chamar("GET", "/agendamentos/painel?de=" + dia + "&ate=" + dia, tokenGestor, null);
        assertThat(((Number) painel.getBody().get("totalElementos")).intValue()).isEqualTo(1);

        // Paciente cancela: a vaga volta a ficar livre
        var canc = chamar("PATCH", "/agendamentos/" + idAg + "/cancelar", tokenPaciente, Map.of("motivo", "imprevisto"));
        assertThat(canc.getBody().get("status")).isEqualTo("CANCELADO");
        List<Map<String, Object>> vagasDepois = http().get().uri("/servicos/" + idOferta + "/vagas?ate=" + inicio.plusDays(10))
                .retrieve().body(List.class);
        assertThat(vagasDepois).hasSize(4);
    }

    @Test
    @SuppressWarnings("unchecked")
    void segurancaDeContaEmProducao() {
        String tokenAdmin = login("admin@teste.dev", "Admin@123456789");

        // Configuração pública dos botões de login
        var provedores = chamar("GET", "/auth/provedores", null, null);
        assertThat(provedores.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat((List<String>) ((Map<String, Object>) provedores.getBody().get("institucional")).get("dominios"))
                .contains("souunit.com.br");

        // E-mail institucional não pode ser cadastrado com senha
        var institucional = chamar("POST", "/auth/cadastro", null, Map.of("nome", "Falso", "email", "falso@souunit.com.br",
                "tipoUsuario", "ALUNO", "senha", "Senha@1234", "aceiteTermos", true));
        assertThat(institucional.getStatusCode()).isEqualTo(HttpStatus.UNPROCESSABLE_CONTENT);

        // Cadastro sem aceite dos termos → 400
        var semAceite = chamar("POST", "/auth/cadastro", null, Map.of("nome", "Sem Aceite", "email", "semaceite@teste.dev",
                "tipoUsuario", "ALUNO", "senha", "Senha@1234", "aceiteTermos", false));
        assertThat(semAceite.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);

        // Conta bloqueada perde o acesso na hora, mesmo com token ainda válido
        var cad = chamar("POST", "/auth/cadastro", null, Map.of("nome", "Bloqueado", "email", "bloqueado@teste.dev",
                "tipoUsuario", "COMUNIDADE", "senha", "Senha@1234", "aceiteTermos", true));
        String tokenBloqueado = (String) cad.getBody().get("accessToken");
        Number idBloqueado = (Number) ((Map<String, Object>) cad.getBody().get("usuario")).get("id");
        assertThat(chamar("GET", "/auth/me", tokenBloqueado, null).getStatusCode()).isEqualTo(HttpStatus.OK);
        chamar("PATCH", "/usuarios/" + idBloqueado, tokenAdmin, Map.of("perfil", "USUARIO", "ativo", false));
        assertThat(chamar("GET", "/auth/me", tokenBloqueado, null).getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);

        // Mudança de perfil invalida o token antigo
        var cad2 = chamar("POST", "/auth/cadastro", null, Map.of("nome", "Promovido", "email", "promovido@teste.dev",
                "tipoUsuario", "COMUNIDADE", "senha", "Senha@1234", "aceiteTermos", true));
        String tokenAntigo = (String) cad2.getBody().get("accessToken");
        Number idPromovido = (Number) ((Map<String, Object>) cad2.getBody().get("usuario")).get("id");
        chamar("PATCH", "/usuarios/" + idPromovido, tokenAdmin, Map.of("perfil", "PROFISSIONAL", "ativo", true));
        var expirado = chamar("GET", "/auth/me", tokenAntigo, null);
        assertThat(expirado.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
        assertThat((String) expirado.getBody().get("detail")).contains("permissões");
        assertThat(chamar("GET", "/auth/me", login("promovido@teste.dev", "Senha@1234"), null).getStatusCode())
                .isEqualTo(HttpStatus.OK);

        // LGPD: excluir a própria conta anonimiza os dados e encerra o acesso
        String tokenPromovido = login("promovido@teste.dev", "Senha@1234");
        assertThat(chamar("DELETE", "/usuarios/me", tokenPromovido, null).getStatusCode()).isEqualTo(HttpStatus.NO_CONTENT);
        assertThat(chamar("GET", "/auth/me", tokenPromovido, null).getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
        assertThat(usuarioRepository.findById(idPromovido.longValue()).orElseThrow().getEmail()).startsWith("removido-");
        assertThat(chamar("POST", "/auth/login", null, Map.of("email", "promovido@teste.dev", "senha", "Senha@1234"))
                .getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
    }
}
