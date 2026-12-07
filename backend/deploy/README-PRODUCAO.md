# Locus API — Produção e login social/institucional

Guia para colocar a API no ar e habilitar os logins **Google**, **Microsoft** e **conta institucional
(@souunit.com.br)**. Para rodar em desenvolvimento, veja o `README.md` da raiz.

---

## 1. Como fica a produção

```
Internet ──HTTPS──► Caddy (portas 80/443, certificado automático)
                      └─► Locus API (Spring Boot, perfil prod)
                            └─► PostgreSQL 18.6 (rede interna, volume persistente)
```

Tudo sobe com um comando a partir de `deploy/compose.prod.yaml`. Só o Caddy fica exposto.

| Item de produção | Onde está |
|---|---|
| Imagem da API (build em 2 etapas, usuário sem privilégios) | `Dockerfile` |
| Banco + API + HTTPS | `deploy/compose.prod.yaml`, `deploy/Caddyfile` |
| Variáveis (modelo) | `deploy/.env.example` |
| Backup diário | `deploy/backup.sh` |
| Primeiro administrador | `LOCUS_ADMIN_EMAIL` / `LOCUS_ADMIN_SENHA` |
| Conta bloqueada/excluída/perfil alterado perde o acesso na hora | `ContaAtivaFilter` |
| Limite de tentativas (login, cadastro, "esqueci a senha") → HTTP 429 | `LimiteTentativasFilter` |
| LGPD: aceite dos termos e "Excluir minha conta" (`DELETE /api/v1/usuarios/me`) | `AuthService`, `UsuarioService` |
| A API se recusa a subir sem as variáveis obrigatórias | `VerificacaoProducao` |
| Swagger e página de teste de login desligados | `application-prod.yaml` |

---

## 2. Subir no servidor

Pré-requisitos: servidor Linux com Docker, um domínio (ex.: `api.locus.com.br`) apontando para o IP do
servidor e as portas 80 e 443 liberadas.

```bash
git clone https://github.com/locus-proj/back.git && cd back
cp deploy/.env.example deploy/.env      # ou copie o arquivo de credenciais recebido
nano deploy/.env                         # preencha domínio, front-end, admin e Client IDs
docker compose -f deploy/compose.prod.yaml --env-file deploy/.env up -d --build
docker compose -f deploy/compose.prod.yaml --env-file deploy/.env logs -f api
```

Espere no log: `The following 1 profile is active: "prod"`, `Started LocusApiApplication` e
`Administrador inicial ... criado`. Teste: `https://SEU_DOMINIO/actuator/health` → `{"status":"UP"}`.

Para testar a stack de produção no próprio computador, use `LOCUS_DOMINIO=localhost` e acesse
`https://localhost/actuator/health`. O navegador vai avisar que o certificado é local; isso é esperado.

**Atualizar a versão:** `git pull` e repita o `up -d --build`.

### Primeiro acesso do administrador

1. Faça login com `LOCUS_ADMIN_EMAIL` e `LOCUS_ADMIN_SENHA` (`POST /api/v1/auth/login`).
2. Troque a senha (`PUT /api/v1/usuarios/me/senha`).
3. Cadastre a instituição, os serviços e as ofertas (`/api/v1/admin/...`) e promova os gestores
   (`PATCH /api/v1/usuarios/{id}` com `perfil: GESTOR` e `idInstituicao`).

Se `LOCUS_ADMIN_SENHA` ficar vazia, o e-mail de `LOCUS_ADMIN_EMAIL` vira ADMIN no primeiro login institucional.

---

## 3. Login com Microsoft e conta institucional (@souunit.com.br)

A UNIT usa **Microsoft 365** para os e-mails dos alunos. Por isso, um único aplicativo registrado na
Microsoft atende aos dois botões:

- **"Entrar com Microsoft"**: contas pessoais (Outlook/Hotmail) e de outras organizações.
- **"Entrar com conta institucional"**: só contas `@souunit.com.br`. A API confere que o token foi emitido
  pelo **tenant da UNIT**, não apenas o e-mail. Contas institucionais recebem `institucional: true` e o tipo
  `ALUNO`. Um e-mail `@souunit.com.br` não pode criar conta com senha nem entrar por outro tenant.

### 3.1 Registrar o aplicativo (Microsoft Entra ID)

Use uma conta Microsoft pessoal. Contas de aluno normalmente não podem registrar aplicativos no tenant da UNIT.

1. Acesse **https://entra.microsoft.com** → **Aplicativos** → **Registros de aplicativo** → **Novo registro**.
2. Preencha:
   - Nome: `Locus`.
   - Tipos de conta: **"Contas em qualquer diretório organizacional e contas Microsoft pessoais"**.
   - URI de redirecionamento: plataforma **Aplicativo de página única (SPA)**, com
     `http://localhost:8080/login-teste.html`.
3. Em **Autenticação → SPA**, adicione também `http://localhost:4200` (Angular) e o endereço do front em
   produção (ex.: `https://locus.com.br`).
4. Copie a **ID do aplicativo (cliente)** para a variável `MICROSOFT_CLIENT_ID`.
5. Em **Configuração de token → Adicionar declaração opcional → ID → `email`**. Isso garante o e-mail nas
   contas organizacionais.
6. Não é preciso criar segredo (client secret): o login usa PKCE, que é seguro para Angular e Flutter.
7. **Flutter:** em **Autenticação**, adicione a plataforma **Aplicativos móveis e da área de trabalho**
   (Android: nome do pacote + hash da assinatura; iOS: bundle ID). O Client ID é o mesmo.

### 3.2 Tenant da UNIT

A API descobre o tenant sozinha pelo domínio. Em produção, fixe o valor para não depender dessa consulta:

1. Abra no navegador
   `https://login.microsoftonline.com/souunit.com.br/v2.0/.well-known/openid-configuration`.
2. O campo `issuer` tem o formato `https://login.microsoftonline.com/XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX/v2.0`.
   O código no meio é o tenant.
3. Coloque esse código em `MICROSOFT_TENANT_INSTITUCIONAL`.

### 3.3 Consentimento da TI da UNIT

No primeiro login institucional, a Microsoft pede ao aluno que aceite o app Locus. Se a UNIT bloquear esse
consentimento, aparece **"Aprovação do administrador necessária"**. Nesse caso, a TI da UNIT precisa conceder
o **consentimento do administrador** ao app (Client ID do passo 3.1, permissões `openid`, `profile` e
`email`). Leve esse pedido ao professor ou à coordenação.

---

## 4. Login com Google

1. Acesse **https://console.cloud.google.com** → crie um projeto `Locus`.
2. **APIs e serviços → Tela de permissão OAuth**: tipo **Externo**, escopos `openid`, `email` e `profile`.
   Enquanto o app estiver em **Teste**, só os e-mails cadastrados em "Usuários de teste" conseguem entrar.
3. **Credenciais → Criar credenciais → ID do cliente OAuth → Aplicativo da Web**:
   - Origens JavaScript autorizadas: `http://localhost:8080`, `http://localhost:4200` e o front em produção.
4. Copie o **ID do cliente** para `GOOGLE_CLIENT_IDS`. Para o Flutter, crie também os clientes **Android** e
   **iOS** e coloque todos separados por vírgula: `GOOGLE_CLIENT_IDS=web-id,android-id,ios-id`.

---

## 5. Testar os logins antes do Angular existir

Com a API no perfil **dev** e as variáveis `MICROSOFT_CLIENT_ID` e/ou `GOOGLE_CLIENT_IDS` definidas
(IntelliJ: *Run → Edit Configurations → Environment variables*):

1. Abra **http://localhost:8080/login-teste.html**.
2. Clique em **Entrar com conta institucional (@souunit.com.br)** e entre com o e-mail da UNIT.
3. A página mostra o token do Locus. **Testar GET /auth/me** confirma `"institucional": true`.

Essa página só existe no perfil dev.

## 6. Como o Angular e o Flutter usam

1. `GET /api/v1/auth/provedores` diz quais botões mostrar, com os Client IDs e a `authority` da Microsoft
   (para o institucional: `https://login.microsoftonline.com/souunit.com.br`).
2. O app faz o login no provedor (MSAL no Angular, `msal_auth`/`flutter_appauth` no Flutter, Google Sign-In)
   e recebe o **ID token**.
3. Envia `{"idToken": "...", "aceiteTermos": true}` para `/api/v1/auth/institucional`, `/microsoft` ou `/google`.
4. A API devolve o JWT do Locus. Daí em diante, ele vai no cabeçalho `Authorization: Bearer <token>`.

---

## 7. Banco de dados

- **Backup:** `sh deploy/backup.sh`. Agende no cron diariamente; ele mantém os últimos 14 arquivos em
  `deploy/backups/`.
- **Restaurar:** veja o comentário no início de `deploy/backup.sh`.
- **Estrutura:** `LOCUS_DDL_AUTO=update` (padrão) cria e atualiza as tabelas a partir das entidades, conforme
  a decisão do projeto. O `update` nunca apaga nem renomeia colunas, e em produção não existe
  `docker compose down -v`. Depois que o modelo estabilizar, use `validate` e aplique mudanças com um script
  revisado, **sempre após um backup**.
- **Banco da faculdade:** se a TI fornecer outro banco, troque `DB_URL`, `DB_USERNAME` e `DB_PASSWORD` (e o
  driver no `pom.xml`, se não for PostgreSQL) e remova o serviço `postgres` do compose.

## 8. Antes de receber pacientes reais

- [ ] Domínio com HTTPS funcionando e `LOCUS_CORS_ORIGINS` só com o endereço real do front-end.
- [ ] SMTP configurado (`SPRING_MAIL_*`) com SPF/DKIM no domínio remetente.
- [ ] Backup agendado e restauração testada uma vez.
- [ ] Senha do administrador inicial trocada.
- [ ] Termos de Uso e Política de Privacidade publicados no front (o cadastro exige `aceiteTermos`).
- [ ] Aprovação da TI e do encarregado de dados (DPO) da UNIT: o sistema guarda dados de saúde (LGPD).
- [ ] Monitoramento externo de `https://SEU_DOMINIO/actuator/health`.
