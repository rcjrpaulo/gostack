# gobarber-web

Site do barbeiro em React 19 e Vite. Regras gerais em [`../AGENTS.md`](../AGENTS.md); regras de negócio, com o arquivo de
cada uma, no [`README.md`](README.md).

## Pastas

```
src/pages/<Pagina>/     index.tsx monta a tela; styles.ts; hooks e componentes que só ela usa ficam ao lado
src/components/         componentes usados por mais de uma página (Button, Input, Tooltip, ToastContainer)
src/hooks/              contextos do site inteiro: sessão (auth) e avisos (toast)
src/routes/             páginas abertas e fechadas (Route.tsx decide o redirecionamento)
src/services/api.ts     único axios; __mocks__/api.ts é o dublê dos testes
src/utils/              funções puras
```

A página importa componentes, hooks e serviços. O contrário não acontece.

## O exemplo a seguir: `pages/Dashboard`

- `useDayAppointments.ts` e `useUnavailableDays.ts` buscam os dados e aplicam a regra (manhã, tarde, próximo horário,
  dias bloqueados).
- `AppointmentsCalendar.tsx`, `AppointmentsSection.tsx` e `DashboardHeader.tsx` desenham.
- `index.tsx` só guarda o dia escolhido e junta as partes.

## Regras deste projeto

- Efeito que busca dados e pode se repetir usa a variável `ignore` na limpeza, como em `useDayAppointments.ts`. Sem ela,
  a resposta atrasada de um dia cobre a do dia atual.
- O que dá para calcular a partir do estado não vira estado.
- Formulário: Unform, schema do Yup e `getValidationErrors`. O erro aparece no campo e nada é enviado.
- Função em contexto é declarada como propriedade (`signOut: () => void`), porque é usada solta depois do `useAuth()`.
- Propriedade só de estilo no styled-components leva `$` (`$isErrored`), para não ir parar no HTML.
- `src/@types/unform-web.d.ts` corrige os tipos do Unform com o React 19. Leia o fim do README antes de mexer.

## Testes

`*.test.tsx` ao lado do código. O padrão é abrir o site inteiro em um endereço com `renderApp('/dashboard')`
(`testUtils.tsx`), com `vi.mock('../../services/api')`, e verificar o que a pessoa vê.
