# mobile

App de estudo do bootcamp GoStack (primeiros conceitos de React Native).
Mostra a lista de projetos de uma API e deixa adicionar projetos novos.

- React Native 0.89 (JavaScript), React 19, axios.
- A API é o exercício `../backend`, na porta 3333.

## Tela

Prints do app rodando no emulador Android, com dados fictícios.

<img src="docs/prints/lista.png" alt="Lista de projetos com o botão de adicionar" height="420">

## Como rodar

```sh
yarn                 # instala as dependências
yarn start           # sobe o Metro
yarn android         # abre no emulador ou aparelho Android
yarn ios             # abre no simulador iOS (antes: instalar os pods na pasta ios)
```

O endereço da API está fixo em `src/services/api.js` (`http://localhost:3333`).
No emulador Android, rode `adb reverse tcp:3333 tcp:3333` para o `localhost` do app chegar na API do computador.

## Regras de negócio

Todo o código do app está em `src/index.js` (tela) e `src/services/api.js` (API).

1. **Listar projetos.** Ao abrir, o app busca `GET /projects` e mostra o título de cada projeto, na ordem que a API devolve (`loadProjects`, chamado no `useEffect`).
2. **Adicionar projeto.** O botão "Adicionar Opacity" envia `POST /projects` com o título `Novo Project <hora atual em milissegundos>` e o dono `Guilherme Peixoto` (`handleAddProjects`).
3. **Projeto novo vai para o fim da lista.** O app mostra o projeto que a API devolveu, sem buscar a lista de novo (`setProjects` em `handleAddProjects`).
4. **Vários toques seguidos.** Cada toque cria um projeto e todos aparecem na lista, mesmo que as respostas cheguem depois (`setProjects(state => [...state, ...])`).
5. **Sem tratamento de erro.** Se a API estiver fora do ar, a lista fica vazia e o botão não adiciona nada. O app não mostra aviso.

## Testes

```sh
yarn test    # roda os testes e mede a cobertura
yarn lint            # ESLint + Prettier
yarn bundle:android  # prova que o Metro resolve todos os módulos (não gera APK)
```

`yarn test` falha se a cobertura de `src/` ficar abaixo de 99% em linhas, funções, ramos ou comandos (`coverageThreshold` em `jest.config.js`).

Os testes ficam em `__tests__/App-test.js`. Eles abrem a tela de verdade com `@testing-library/react-native` e trocam só as chamadas `get` e `post` da API por respostas de mentira.

Fora da cobertura, por não serem lógica do app:

| Arquivo | Motivo |
| --- | --- |
| `index.js` | Só registra o app no React Native. |
| `babel.config.js`, `metro.config.js`, `jest.config.js`, `jest.setup.js`, `jest.setupAfterEnv.js`, `eslint.config.js` | Configuração. |
| `android/`, `ios/` | Projetos nativos gerados pelo template. |
