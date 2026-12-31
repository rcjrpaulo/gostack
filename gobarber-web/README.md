# gobarber-web

Site do GoBarber (GoStack), usado pelo barbeiro: ele entra na conta, vê os
horários marcados em cada dia e cuida do próprio perfil. Conversa com a API do
`gobarber-backend/` desta mesma pasta, em `http://localhost:3333`.

Feito com React 19, TypeScript 7, Vite 8, React Router 8, styled-components 6,
Unform, Yup, react-day-picker 10, react-spring 10 e date-fns 4.

## Telas

Prints do projeto rodando localmente, com dados fictícios.

<img src="docs/prints/agenda.png" alt="Horários marcados no dia, com o calendário" width="800">

| Login | Cadastro | Perfil |
| --- | --- | --- |
| <img src="docs/prints/login.png" alt="Tela de login" height="300"> | <img src="docs/prints/cadastro.png" alt="Tela de cadastro" height="300"> | <img src="docs/prints/perfil.png" alt="Edição do perfil do barbeiro" height="300"> |

## Como rodar

Precisa de Node 24 (ou 22.22 em diante) e Yarn 1.

```bash
yarn             # instala
yarn dev         # abre em modo de desenvolvimento (yarn start faz o mesmo)
yarn build       # confere os tipos e gera a versão final na pasta dist/
yarn preview     # serve a pasta dist/
yarn typecheck   # só confere os tipos
yarn lint        # confere o código com ESLint e Prettier
```

Para entrar e ver dados, a API do `gobarber-backend/` precisa estar no ar na
porta 3333.

## Arquitetura em poucas linhas

- Cada página fica na sua pasta, com os hooks e componentes que só ela usa. Exemplo: em `src/pages/Dashboard`, os hooks
  buscam a agenda e aplicam as regras, os componentes desenham e o `index.tsx` junta.
- Sessão e avisos são contextos (`src/hooks`), e há um único cliente HTTP (`src/services/api.ts`).

Detalhes em [`AGENTS.md`](AGENTS.md).

## Regras de negócio

### Login e sessão

| Regra | Onde está no código |
| --- | --- |
| Entrar pede e-mail e senha à API (`POST /sessions`). A API devolve o token e os dados do usuário. | `src/hooks/auth.tsx` (`signIn`) |
| O token e o usuário ficam guardados no navegador (`@GoBarber:token` e `@GoBarber:user`). Ao abrir o site de novo, a sessão volta sozinha, mas só se os dois estiverem guardados. | `src/hooks/auth.tsx` (`useState`) |
| Com sessão, todo pedido à API leva o token (`Authorization: Bearer <token>`). | `src/hooks/auth.tsx` (`signIn`, `useState`) |
| Sair apaga o token e o usuário do navegador e para de mandar o token nos pedidos. | `src/hooks/auth.tsx` (`signOut`) |
| Quando o perfil muda, os dados do usuário são trocados na tela e no navegador; o token continua o mesmo. | `src/hooks/auth.tsx` (`updateUser`) |
| `useAuth` e `useToast` só funcionam dentro dos seus provedores; fora deles dão erro. | `src/hooks/auth.tsx`, `src/hooks/toast.tsx` |

### Páginas e quem pode abrir

| Regra | Onde está no código |
| --- | --- |
| Páginas abertas: `/` (entrar), `/signup` (cadastro), `/forgot-password` e `/reset-password`. Páginas fechadas: `/dashboard` e `/profile`. | `src/routes/index.tsx` |
| Quem não entrou e tenta abrir uma página fechada vai para `/`. | `src/routes/Route.tsx` |
| Quem já entrou e tenta abrir uma página aberta vai para `/dashboard`. | `src/routes/Route.tsx` |

### Formulários

Em todos: os erros aparecem no próprio campo (borda vermelha e um balão com a
mensagem) e nada é enviado à API enquanto houver erro.

| Regra | Onde está no código |
| --- | --- |
| Entrar: e-mail obrigatório e em formato válido; senha obrigatória. Se a API recusar, aparece o aviso "Erro na autenticação". Se der certo, abre o `/dashboard`. | `src/pages/SignIn/index.tsx` |
| Cadastro: nome obrigatório; e-mail obrigatório e válido; senha com 6 caracteres ou mais. Envia `POST /users`. Se der certo, vai para `/` e mostra "Cadastro efetuado."; se a API recusar, fica no formulário e mostra "Error ao se cadastrar.". | `src/pages/SignUp/index.tsx` |
| Esqueci a senha: e-mail obrigatório e válido. Envia `POST /password/forgot` só com o e-mail. Enquanto espera, o botão fica travado com "Carregando...". Mostra aviso de sucesso ou de erro. | `src/pages/ForgotPassword/index.tsx` |
| Nova senha: senha obrigatória e confirmação igual à senha. Envia `POST /password/reset` com a senha, a confirmação e o `token` que veio no endereço (`?token=`). Se der certo, vai para `/`; se não, mostra "Erro na resetar senha". | `src/pages/ResetPassword/index.tsx` |
| Perfil: nome obrigatório; e-mail obrigatório e válido. Se a senha atual for preenchida, a nova senha e a confirmação passam a ser obrigatórias. A confirmação tem de ser igual à nova senha. Envia `PUT /profile`, atualiza o usuário, mostra "Perfil atualizado." e volta para o início. | `src/pages/Profile/index.tsx` (`handleSubmit`), `src/pages/Profile/schema.ts` |
| Foto do perfil: ao escolher uma imagem, ela é enviada na hora (`PATCH /users/avatar`, campo `avatar`), a foto nova aparece e sai o aviso "Avatar atualizado". | `src/pages/Profile/AvatarField.tsx` (`handleAvatarChange`) |
| Os erros de validação viram uma mensagem por campo. | `src/utils/getValidationErrors.ts` |

### Agenda (dashboard)

| Regra | Onde está no código |
| --- | --- |
| A agenda abre no dia de hoje. | `src/pages/Dashboard/index.tsx` (`selectedDate`) |
| Os horários do dia escolhido vêm de `GET /appointments/me` (ano, mês e dia) e são pedidos de novo quando o dia muda. | `src/pages/Dashboard/useDayAppointments.ts` |
| Horário antes do meio-dia aparece em "Manhã"; do meio-dia em diante, em "Tarde". | `src/pages/Dashboard/useDayAppointments.ts` (`isMorning`) |
| "Agendamento a seguir" só aparece quando o dia escolhido é hoje, e mostra o primeiro horário depois da hora atual. | `src/pages/Dashboard/index.tsx` e `src/pages/Dashboard/useDayAppointments.ts` (`nextAppointment`) |
| O texto "Hoje" só aparece quando o dia escolhido é hoje. A data e o dia da semana aparecem em português. | `src/pages/Dashboard/index.tsx` |
| Os dias livres do mês vêm de `GET /providers/<id do usuário>/month-availability` (ano e mês) e são pedidos de novo quando o mês muda. | `src/pages/Dashboard/useUnavailableDays.ts` |
| No calendário, sábado e domingo ficam sempre bloqueados, assim como os dias que a API diz que não têm horário livre. | `src/pages/Dashboard/AppointmentsCalendar.tsx` (`disabled`), `src/pages/Dashboard/useUnavailableDays.ts` |
| Só dá para escolher um dia de segunda a sexta que não esteja bloqueado. | `src/pages/Dashboard/AppointmentsCalendar.tsx` (`handleDayClick`) |
| Não dá para voltar a um mês anterior ao atual. | `src/pages/Dashboard/AppointmentsCalendar.tsx` (`startMonth`) |
| O nome do usuário leva ao perfil e o botão de desligar sai da conta. | `src/pages/Dashboard/DashboardHeader.tsx` |

### Avisos e componentes

| Regra | Onde está no código |
| --- | --- |
| Um aviso pode ser de sucesso (verde), erro (vermelho) ou informação (azul). Sem tipo, é de informação. | `src/components/ToastContainer/Toast/styles.ts` |
| Cada aviso some sozinho depois de 4,5 segundos, ou antes, se o usuário clicar no botão de fechar. | `src/components/ToastContainer/Toast/index.tsx` |
| Vários avisos ficam empilhados, na ordem em que chegaram. | `src/hooks/toast.tsx` |
| O campo fica laranja enquanto está em foco, mantém o ícone laranja se tiver texto e fica vermelho, com o balão da mensagem, quando tem erro. | `src/components/Input/index.tsx`, `src/components/Input/styles.ts` |
| O botão em carregamento mostra "Carregando..." e não pode ser clicado. | `src/components/Button/index.tsx` |
| A API fica em `http://localhost:3333`. | `src/services/api.ts` |

## Testes e cobertura

```bash
yarn test         # roda os testes uma vez, com cobertura
yarn coverage     # o mesmo que yarn test
yarn test:watch   # fica rodando enquanto você mexe no código
```

Os testes usam Vitest, jsdom e Testing Library, com a API trocada por um dublê.
A cobertura mínima é de 99% em linhas, funções, desvios e comandos: abaixo
disso o `yarn test` falha (limites em `vite.config.ts`). O relatório completo
fica em `coverage/index.html`.

Ficam fora da conta da cobertura, por não serem código do app:

- `src/setupTests.ts`: preparação dos testes.
- `src/testUtils.tsx` e `src/services/__mocks__/`: ajuda e dublê usados só pelos testes.
- `src/**/*.test.{ts,tsx}`: os próprios testes.
- `src/**/*.d.ts`: só declarações de tipos.

## Observação sobre o Unform

O Unform (`@unform/core` e `@unform/web`) está na última versão que existe, a
2.1.6, de 2021. Ela funciona com o React 19, mas os tipos que vêm no pacote não
compilam com os tipos do React 19. Por isso `src/@types/unform-web.d.ts` troca
só a tipagem do `Form` (ligado em `paths`, no `tsconfig.json`).
