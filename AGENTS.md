# AGENTS.md

Coleção de oito projetos do bootcamp GoStack (Rocketseat, 2020), atualizados em dezembro de 2026. Cada pasta é um
projeto independente. O GoBarber (`gobarber-backend`, `gobarber-web`, `gobarber-app`) é o produto: agendamento com
barbeiros. Os outros cinco são exercícios e devem continuar pequenos.

Este arquivo vale para o repositório inteiro. Nos três `gobarber-*` há também um `AGENTS.md` com a arquitetura do
projeto: leia os dois antes de mexer.

## Onde ler

| Arquivo | Quando ler |
| --- | --- |
| [`gobarber-backend/AGENTS.md`](gobarber-backend/AGENTS.md) | Vai mexer na API |
| [`gobarber-web/AGENTS.md`](gobarber-web/AGENTS.md) | Vai mexer no site do barbeiro |
| [`gobarber-app/AGENTS.md`](gobarber-app/AGENTS.md) | Vai mexer no app do cliente |
| [`docs/agents/architecture.md`](docs/agents/architecture.md) | Quer saber onde colocar código, como os projetos conversam ou como são os exercícios |
| [`docs/agents/testing.md`](docs/agents/testing.md) | Vai escrever ou rodar testes |
| [`docs/agents/database.md`](docs/agents/database.md) | Vai mexer em tabela, migration, cache ou notificação |
| `README.md` de cada pasta | Regras de negócio, com o arquivo onde cada uma está |
| `docs/agents/skills/` | Guias de planejar, implementar, revisar, testar e simplificar (também como `/plan`, `/implement`...) |

## Restrições absolutas

1. **Nada de workspaces do Yarn na raiz.** Cada projeto tem o seu `yarn.lock`. Juntar as dependências mudaria a
   resolução dos apps React Native. A raiz tem só ferramentas.
2. **O contrato da API é compartilhado.** Rota, campo ou mensagem que muda no `gobarber-backend` quebra o
   `gobarber-web` e o `gobarber-app`. A mudança só está pronta quando os três foram conferidos.
3. **Não mude as chaves gravadas:** `@GoBarber:token` e `@GoBarber:user` (navegador e aparelho) e
   `@GithubExplorer:repositories`. Quem já usa perderia a sessão ou a lista.
4. **Migration que já existe não é editada.** Mudança de tabela é uma migration nova, e `synchronize` nunca é ligado.
5. **Limite de cobertura não desce** (99% em todos os projetos) e arquivo novo não entra na lista de exclusão para passar.
6. **Regra do linter não é desligada no projeto inteiro.** Exceção é por pasta, com o motivo escrito no config.
7. **React Native sobe em bloco.** `react`, `react-native` e `@react-native/*` seguem o guia de upgrade; não atualize um só.

## Stack

| Projeto | Linguagem | Principais | Testes |
| --- | --- | --- | --- |
| `gobarber-backend` | TypeScript 6 | Express 5, TypeORM (Postgres e MongoDB), Redis, tsyringe | Jest, ts-jest, supertest |
| `gobarber-web` | TypeScript 7 | React 19, Vite 8, React Router 8, styled-components, Unform | Vitest, Testing Library |
| `gobarber-app` | TypeScript 6 | React Native 0.89, React Navigation 7, styled-components, Unform | Jest, Testing Library |
| `backend` | JavaScript | Express 5 | `node --test`, c8 |
| `frontend` | JavaScript | React 19, Vite 8 | Vitest, Testing Library |
| `mobile` | JavaScript | React Native 0.89 | Jest, Testing Library |
| `typescript` | TypeScript 7 | Express 5 | Jest, SWC |
| `primeiro-projeto-react` | TypeScript 7 | React 19, Vite 8, API do GitHub | Vitest, Testing Library |

Node 24 (`.nvmrc`) e Yarn 1. No Node 22 os testes do `gobarber-app` travam sem mensagem de erro.

Nos projetos marcados com TypeScript 7, o `tsc` é o 7 (`@typescript/native`) e o pacote `typescript` aponta para o 6,
porque o typescript-eslint ainda usa a API antiga. Não "corrija" essa duplicidade.

## Pastas da raiz

```
backend/ frontend/ mobile/ typescript/ primeiro-projeto-react/   exercícios
gobarber-backend/ gobarber-web/ gobarber-app/                    o produto
scripts/            lista dos projetos e execução de um script em cada um
eslint.regras.cjs   limites e regras comuns do ESLint (sem dependências)
.prettierrc .editorconfig .prettierignore   valem para todas as pastas
docs/agents/        documentação para agentes
```

## Comandos

Na raiz:

```bash
yarn && yarn instalar          # ferramentas da raiz e dependências dos oito projetos
yarn lint                      # também: format:check, typecheck, coverage, build
yarn projetos lint --so=gobarber-web,gobarber-app
yarn verificar                 # tudo o que o CI roda, menos os testes com banco
```

Dentro de cada projeto valem os mesmos nomes: `yarn lint`, `lint:fix`, `format`, `format:check`, `test`, `coverage`, e
`typecheck` e `build` onde existem. Nos apps, `yarn bundle:android` prova que o Metro resolve todos os módulos; não gera
APK. Os testes com banco de verdade são `yarn test:integration` no `gobarber-backend`.

## Lint, formatação e hooks

- Prettier: um `.prettierrc` na raiz. Markdown, `android/`, `ios/` e templates ficam de fora (`.prettierignore`).
- ESLint: cada projeto tem o próprio config, com os presets recomendados da sua tecnologia, e soma as regras de
  `eslint.regras.cjs`: até 400 linhas por arquivo, 80 por função, complexidade 15.
- `pre-commit`: Prettier e ESLint só nos arquivos alterados, com as ferramentas do projeto de cada arquivo.
- `commit-msg`: Conventional Commits. `pre-push`: lint e cobertura dos oito projetos.
- Projeto novo: entre na lista de `scripts/projetos.mjs`, na matriz do CI e no `dependabot.yml`. Um teste cobra a primeira.

## Git e publicação

- Branch a partir da `master`, PR com o modelo de `.github/`. Mensagens em português, com escopo da pasta:
  `fix(gobarber-web): ...`.
- Commit só de formatação entra em `.git-blame-ignore-revs`.
- Não há publicação automática: nada deste repositório está no ar.

## Segurança

- `.env` nunca é versionado; variável nova entra em `gobarber-backend/.env.example` sem valor real.
- Nos apps e nos sites tudo é público: não existe lugar para segredo em `gobarber-web` nem em `gobarber-app`.
- Usuário só sai da API por `instanceToInstance`, que esconde a senha e monta `avatar_url`.
- As limitações conhecidas da API estão no README do `gobarber-backend`. Não prometa o contrário na documentação.

## Definition of Done

- [ ] `yarn verificar` passa; mexeu em repositório, migration ou rota da API, `yarn test:integration` também
- [ ] O teste novo falha sem a mudança
- [ ] Mudou o contrato da API? `gobarber-web` e `gobarber-app` foram conferidos
- [ ] A tela foi aberta. Sem aparelho ou emulador para o app, diga isso no PR
- [ ] A tabela de regras do README do projeto aponta para o arquivo certo
