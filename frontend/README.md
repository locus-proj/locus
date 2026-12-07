# Locus — Front-end

O **Locus** é uma plataforma web que facilita a busca por clínicas-escola e serviços de saúde oferecidos por instituições de ensino superior, permitindo consultar especialidades, localizar atendimentos e acessar funcionalidades de agendamento.

Este repositório contém o **front-end da aplicação**, desenvolvido em Angular. O back-end é desenvolvido separadamente, utilizando Java e Spring Boot.

## Tecnologias utilizadas

- Angular 22
- TypeScript
- SCSS
- Angular Router
- Vitest (testes unitários)
- ESLint

## Pré-requisitos

Para executar o projeto localmente, é necessário ter instalado:

- **Node.js:** versão compatível com Angular 22 (recomendado Node.js 24.15.0 ou superior, na linha 24).
- **npm:** gerenciador de pacotes incluído no Node.js.
- **Git:** para clonar o repositório.

Verifique a instalação:

```bash
node -v
npm -v
git --version
```

## Como executar o projeto

**1. Clone o repositório**

```bash
git clone https://github.com/locus-proj/web.git
```

**2. Acesse a pasta do projeto**

```bash
cd web
```

**3. Instale as dependências**

```bash
npm ci
```

**4. Inicie o servidor de desenvolvimento**

```bash
npm start
```

**5. Acesse a aplicação**

Abra no navegador:

http://localhost:4200

O Angular atualizará automaticamente a aplicação quando os arquivos forem modificados.

> **Nota:** parte das funcionalidades utiliza dados simulados (mocks) enquanto a integração com o back-end Spring Boot está em desenvolvimento.

## Comandos úteis

| Comando                          | Descrição                            |
| -------------------------------- | ------------------------------------ |
| `npm start`                      | Inicia o servidor de desenvolvimento |
| `npm run build`                  | Gera o build de produção             |
| `npm run lint`                   | Executa a análise estática do código |
| `npm test -- --watch=false`      | Executa os testes unitários          |
| `npx ng generate component nome` | Gera um componente Angular           |

## Estrutura do projeto

```text
src/
├── app/
│   ├── core/          # Configurações e serviços globais
│   ├── shared/        # Componentes e modelos reutilizáveis
│   ├── layouts/       # Layouts da aplicação
│   └── features/      # Funcionalidades e páginas
├── environments/      # Configurações de ambiente
└── styles/            # Estilos globais e design tokens

public/                # Imagens e recursos estáticos
```

## Desenvolvimento em equipe

O desenvolvimento é organizado em branches específicas para funcionalidades, correções e configurações.

Padrão de nomenclatura:

- `feat/nome-da-feature` — novas funcionalidades.
- `fix/nome-do-problema` — correções.
- `chore/nome-da-tarefa` — configurações e manutenção.

Os commits seguem o padrão **Conventional Commits**.

As alterações devem ser revisadas antes de serem integradas à branch principal.

## Repositórios

- **Front-end:** https://github.com/locus-proj/web
- **Back-end:** https://github.com/locus-proj/back

## Protótipo

O design da aplicação segue o protótipo desenvolvido no Figma:

[Visualizar protótipo do Locus](https://www.figma.com/design/3neRXyIbldpkI0nsQcePvl/proj---ext-web?node-id=51-2&p=f)
