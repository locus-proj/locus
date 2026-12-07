# LOCUS — Plano de Implementação Front-end

Este é o documento único de planejamento e rastreamento da implementação do front-end do **Locus**.

---

## 1. Diretrizes do Projeto

- **Tecnologia:** Angular 22 (Standalone Components), TypeScript, SCSS.
- **Visual:** Figma (`proj - ext+web` - Key: `3neRXyIbldpkI0nsQcePvl`).
- **Arquitetura:** Feature-based, signals-first (`signal()`, `computed()`, `input()`, `output()`), Signal Forms.
- **Estratégia de Renderização:** SPA pura (CSR).
- **Integração com Back-end:** Frontend-First / Mock-First. Mocks isolados em cada feature até a liberação dos endpoints Spring Boot.

---

## 2. Design Tokens Essenciais

- `$color-main-green`: `#94FB6C` (Primária / CTA)
- `$color-bg-primary`: `#121414` (Fundo geral)
- `$color-bg-secondary`: `#1A1C1C` (Cards e seções)
- `$color-bg-input`: `#0D0F0F` (Campos de formulário)
- `$color-main-white`: `#F1F1F1` (Textos principais)
- `$color-subtitle-grey`: `#B5B5B5` (Legendas e placeholders)
- Fontes: **Sora** (títulos), **Inter** (UI e textos), **Poppins** (marca).

---

## 3. Marcos de Execução

- [x] **M01 — Fundação Angular & Configurações Essenciais**
  - TypeScript strict, strictTemplates, ESLint configurado.
  - HttpClient e roteamento configurados.
  - SCSS com variáveis de tokens e reset.
  - Limpeza do template inicial.
  - CI (GitHub Actions) configurado.
  - Branch: `chore/m01-foundation`

- [x] **M02 — Design System & Componentes Compartilhados**
  - Componentes: Button (Primary, Ghost, Neutral, Danger), Input (Underline, Box), Header, Footer, Badge, Card, Logo, LoadingIndicator, EmptyState, ErrorState.
  - Modelos provisórios: User, Clinic, HealthService, Appointment.
  - Branch: `feat/m02-design-system`

- [x] **M03 — Home Pública**
  - MainLayout com Header/Footer reutilizáveis.
  - Hero com Search Widget (serviço e localização), Seção de Confiança (Sobre o atendimento) e Funcionalidades.
  - Navegação reativa para `/servicos` com query parameters.
  - Branch: `feat/m03-home`

- [x] **M04 — Autenticação (UI)**
  - AuthLayout (suporte a card centralizado e split-screen).
  - Telas: Login, Cadastro, Alterar Senha, Verificar E-mail, Nova Senha e Senha Alterada.
  - Validações locais reativas de e-mail e senha.
  - Ações de Google login e autenticação com comportamento demonstrativo desacoplado do backend.
  - Ajustes pós-revisão: botão "Entrar" do Header direcionando para `/auth/login` e suavização da transição entre Hero e TrustSection sem faixas ou cortes abruptos.
  - Branch: `feat/m04-auth-ui`

- [x] **M05 — Descoberta de Clínicas & Serviços**
  - Página de busca e listagem (`/servicos`) com filtros por Custo (Gratuito, Tarifa Social, Particular), Tipo de Serviço e Distância (km).
  - Ordenação dinâmica por Relevância, Melhores Avaliados e Menor Distância.
  - Cards fiéis ao Figma com tags de especialidade, classificação por estrelas, badges e botão de ação direta.
  - Página de detalhes da instituição (`/servicos/:id`) com "Sobre a Clínica", "Serviços Oferecidos" e "Requisitos de Acesso".
  - Mocks centralizados e isolados em `services.mock.ts` e gerenciamento reativo com Signals em `ServicesService`.
  - Estados de lista vazia (`app-empty-state`) e carregamento integrados.
  - Branch: `feat/m05-clinic-discovery`

- [x] **M06 — Agendamentos & Perfil do Usuário**
  - Widget interativo de agendamento de triagem (`app-scheduling-widget`) integrado ao detalhe da clínica com seleção de especialidade, calendário com dias vagos, seleção de horários/estudantes-supervisores e observações.
  - Tela de Perfil (`/perfil`) com dados do usuário (Barbara Silva), atalhos de configurações (Alterar Senha, Notificações, Privacidade).
  - Listagem e histórico de agendamentos com badges de status (Confirmado, Pendente, Concluído, Cancelado), alternância entre agendamentos ativos e histórico, e ações de reagendamento/cancelamento.
  - Mock-First reativo através do `AppointmentsService` com Signals e dados isolados em `appointments.mock.ts`.
  - Branch: `feat/m06-appointments`

- [ ] **M07 — Área Administrativa**
  - Layout admin com sidebar.
  - Abas de moderação, catálogo de serviços e agenda de profissionais.
  - Branch: `feat/m07-admin-ui`

- [ ] **M08 — Integração com Spring Boot & QA Final**
  - Substituição da camada de mocks por chamadas `HttpClient` reais.
  - Testes E2E, validação visual e auditoria de acessibilidade WCAG AA.
  - Branch: `feat/m08-integration-qa`
