# Locus API (back-end)

API REST do **Projeto Locus** — agendamento nas clínicas-escola da UNIT-PE.
Java 21 · Spring Boot 4.1 · Spring Data JPA/Hibernate · PostgreSQL · Docker.

## Rodar em 3 passos

1. Abra o **Docker Desktop** (aguarde "Engine running").
2. Rode `LocusApiApplication` pelo IntelliJ/VS Code, ou no terminal: `./mvnw spring-boot:run` (Windows: `.\mvnw spring-boot:run`).
3. Aguarde no log `Carga inicial concluída` e acesse:

| O quê | Endereço |
|---|---|
| Health check | http://localhost:8080/actuator/health |
| Swagger (documentação interativa) | http://localhost:8080/swagger-ui.html |
| Caixa de e-mails de teste (Mailpit) | http://localhost:8025 |
| Teste de login Google / Microsoft / institucional | http://localhost:8080/login-teste.html |

O perfil `dev` sobe sozinho o PostgreSQL (porta 5433) e o Mailpit pelo `compose.yaml`
e cria dados de teste na primeira execução.

## Usuários de teste (perfil dev)

| E-mail | Senha | Perfil |
|---|---|---|
| admin@locus.dev | Admin@123 | ADMIN |
| gestor@locus.dev | Gestor@123 | GESTOR (UNIT-PE) |
| ana.souza@locus.dev | Prof@1234 | PROFISSIONAL |
| paciente@locus.dev | Paciente@123 | USUARIO |

## Login social e institucional

A API aceita login por e-mail e senha, **Google**, **Microsoft** e **conta institucional @souunit.com.br**
(Microsoft 365 da UNIT). Para habilitar, defina `MICROSOFT_CLIENT_ID` e/ou `GOOGLE_CLIENT_IDS`.
Passo a passo para registrar os aplicativos: `deploy/README-PRODUCAO.md`, seções 3 e 4.

## Produção

Dockerfile, compose com HTTPS (Caddy), variáveis, backup e checklist: **`deploy/README-PRODUCAO.md`**.
Credenciais reais ficam só no arquivo `deploy/.env` do servidor, que nunca vai para o GitHub.

## Testes

```
./mvnw test          # unitários + integração (Docker aberto)
```

Coleção de testes manuais/automáticos da API: pasta `bruno/` (extensão Bruno do VS Code).

## Estrutura

```
br.unit.locus
├── config/       segurança, JWT, CORS, OpenAPI, carga inicial
├── controller/   endpoints REST (/api/v1/**)
├── service/      regras de negócio
├── repository/   Spring Data JPA
├── model/        entidades JPA (+ enums/)
├── dto/          dados de entrada e saída
├── mapper/       MapStruct (entidade ↔ DTO)
├── security/     JWT, login social/institucional, conta ativa, limite de tentativas
└── exception/    erros padronizados (ProblemDetail)
```

Documentação completa: "Locus Backend - Como Rodar" e "Análise do Locus Backend".
