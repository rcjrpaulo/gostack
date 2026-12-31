# gobarber-app

App mobile do GoBarber, do bootcamp GoStack. O cliente entra na conta, escolhe um cabeleireiro e marca um horário.

- React Native 0.89 (TypeScript), React 19, React Navigation 7, styled-components 6, Unform, Yup, axios.
- A API é o exercício `../gobarber-backend`, na porta 3333.

## Telas

Prints do app rodando no emulador Android, com dados fictícios.

| Login | Cadastro | Cabeleireiros | Agendamento | Concluído |
| --- | --- | --- | --- | --- |
| <img src="docs/prints/login.png" alt="Tela de login" height="420"> | <img src="docs/prints/cadastro.png" alt="Tela de cadastro" height="420"> | <img src="docs/prints/painel.png" alt="Lista de cabeleireiros" height="420"> | <img src="docs/prints/agendar.png" alt="Escolha da data e do horário" height="420"> | <img src="docs/prints/criado.png" alt="Agendamento concluído" height="420"> |

## Como rodar

Precisa de Node 24 (`.nvmrc`; no Node 22 os testes travam) e Yarn 1.

```sh
yarn                 # instala as dependências
yarn start           # sobe o Metro
yarn android         # abre no emulador ou aparelho Android
yarn ios             # abre no simulador iOS (antes: instalar os pods na pasta ios)
```

O endereço da API está fixo em `src/services/api.ts` (`http://192.168.100.94:3333`). Troque pelo IP do computador que roda a API.

As fontes Roboto Slab ficam em `assets/fonts`. Se trocar as fontes, rode `npx react-native-asset` para copiar para o Android e o iOS.

## Arquitetura em poucas linhas

- Cada tela fica na sua pasta, com o hook e os componentes que só ela usa (veja `src/pages/CreateAppointment`).
- Duas pilhas de navegação, com e sem login. A sessão fica em um contexto (`src/hooks/auth.tsx`).

Detalhes em [`AGENTS.md`](AGENTS.md).

## Regras de negócio

### Sessão (`src/hooks/auth.tsx`)

1. **Entrar.** `signIn` envia e-mail e senha para `POST /sessions`. A API devolve o token e o usuário.
2. **Sessão guardada no aparelho.** O token e o usuário ficam no AsyncStorage, nas chaves `@GoBarber:token` e `@GoBarber:user`.
3. **Token em toda chamada.** Depois de entrar, toda chamada da API leva o cabeçalho `Authorization: Bearer <token>`.
4. **Abrir o app já logado.** Ao abrir, o app lê o AsyncStorage. Se achar token e usuário, a pessoa já entra logada. Se faltar um dos dois, entra deslogada.
5. **Sair.** `signOut` apaga as duas chaves e a pessoa volta para o login.
6. **Só dentro do `AuthProvider`.** `useAuth` fora do `AuthProvider` dá erro.

### Navegação (`src/routes`)

7. **Carregando.** Enquanto o app lê o AsyncStorage, mostra só um indicador de carregamento (`routes/index.tsx`).
8. **Sem usuário:** telas de login e de cadastro (`auth.routes.tsx`).
9. **Com usuário:** painel, novo agendamento, agendamento criado e perfil (`app.routes.tsx`).

### Login (`src/pages/SignIn`)

10. E-mail é obrigatório e precisa ter formato de e-mail. Senha é obrigatória.
11. Campo inválido fica com a borda vermelha e nada é enviado para a API (`getValidationErrors` + `Input`).
12. Se a API recusar, aparece o alerta "Erro na autenticação".
13. No teclado, "próximo" no e-mail leva para a senha, e "enviar" na senha faz o login.
14. "Esqueci minha senha" ainda não faz nada.

### Cadastro (`src/pages/SignUp`)

15. Nome é obrigatório. E-mail é obrigatório e precisa ter formato de e-mail. Senha precisa ter no mínimo 6 caracteres.
16. Com tudo válido, envia nome, e-mail e senha para `POST /users`.
17. Se a API aceitar, aparece o alerta "Cadastro realizado com sucesso." e o app volta para o login.
18. Se a API recusar, aparece só o alerta "Error ao se cadastrar." e a pessoa continua no cadastro.

### Painel (`src/pages/Dashboard`)

19. Mostra o nome e a foto do usuário logado.
20. Lista os cabeleireiros de `GET /providers` (`src/hooks/providers.ts`). O texto "Segunda à Sexta, 8h às 18h" é fixo na tela.
21. Tocar em um cabeleireiro abre o agendamento com ele já escolhido.
22. Tocar na foto abre o perfil (tela ainda vazia). "Logout" sai da conta.

### Novo agendamento (`src/pages/CreateAppointment`)

23. Mostra todos os cabeleireiros. O escolhido fica laranja e pode ser trocado.
24. Busca os horários em `GET /providers/:id/day-availability`, com ano, mês e dia. Começa no dia de hoje. Busca de novo ao trocar o cabeleireiro ou a data (`useDayAvailability.ts`).
25. Horários antes das 12h ficam em "Manhã". Os outros ficam em "Tarde" (`useDayAvailability.ts`).
26. Horário ocupado fica apagado e não pode ser escolhido.
27. "Selecionar data" abre e fecha o calendário. No Android o calendário fecha sozinho ao escolher a data (`DateField.tsx`).
28. "Agendar" envia `POST /appointments` com o cabeleireiro e a data na hora escolhida, com minutos zerados.
29. Se a API aceitar, abre a tela de agendamento criado. Se recusar, aparece o alerta "Erro ao criar agendamento".
30. O app não obriga a escolher um horário. Sem escolha, envia 00:00 e quem recusa é a API.

### Agendamento criado (`src/pages/AppointmentCreated`)

31. Mostra a data marcada por extenso, em português. Exemplo: "segunda-feira, dia 04 de janeiro de 2027 às 15:00h".
32. "Ok" volta para o painel e apaga o histórico de telas. O botão de voltar não retorna ao agendamento.

## Testes

```sh
yarn test        # roda os testes e mede a cobertura
yarn lint            # ESLint + Prettier
yarn bundle:android  # prova que o Metro resolve todos os módulos (não gera APK)
yarn typecheck
```

`yarn test` falha se a cobertura de `src/` ficar abaixo de 99% em linhas, funções, ramos ou comandos (`coverageThreshold` em `jest.config.js`).

Os testes ficam em `__tests__`. Eles abrem o app inteiro com `@testing-library/react-native`, com a navegação, os formulários e os estilos de verdade. São de mentira:

- a API: `__tests__/helpers/api.ts` responde no lugar do servidor;
- o AsyncStorage: guarda os dados na memória;
- as partes nativas que só existem no aparelho: área segura da tela, botão `RectButton` e calendário (`jest.setup.js`).

Fora da cobertura, por não serem lógica do app:

| Arquivo | Motivo |
| --- | --- |
| `src/@types/*.d.ts` | Só declarações de tipos. |
| `index.js` | Só registra o app no React Native. |
| `babel.config.js`, `metro.config.js`, `jest.config.js`, `jest.setup.js`, `jest.setupAfterEnv.js`, `eslint.config.js`, `react-native.config.js` | Configuração. |
| `android/`, `ios/` | Projetos nativos gerados pelo template. |
