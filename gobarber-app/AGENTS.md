# gobarber-app

App do cliente em React Native 0.89 (sem Expo). Regras gerais em [`../AGENTS.md`](../AGENTS.md); regras de negócio no
[`README.md`](README.md).

## Pastas

```
src/pages/<Tela>/       index.tsx monta a tela; styles.ts; hook e componentes que só ela usa ficam ao lado
src/components/         usados por mais de uma tela (AuthLayout, Button, Input)
src/hooks/              sessão (auth.tsx) e lista de cabeleireiros (providers.ts)
src/routes/             pilha sem login, pilha com login e a escolha entre as duas
src/@types/             parâmetros de cada rota (navigation.d.ts)
__tests__/              testes e, em helpers/, a API e o aparelho de mentira
android/ ios/           projetos nativos do template: só mude por necessidade nativa
```

## O exemplo a seguir: `pages/CreateAppointment`

`useDayAvailability.ts` busca os horários e separa manhã e tarde. `ProviderPicker`, `DateField` e `HoursSection`
desenham. `index.tsx` guarda as escolhas e envia o agendamento.

## Regras deste projeto

- Efeito que busca dados e pode se repetir usa a variável `ignore` na limpeza, como em `useDayAvailability.ts`.
- Rota nova entra em `src/@types/navigation.d.ts`, senão o `navigate` não compila.
- Espaço da barra de status e da barra de baixo vem de `useSafeAreaInsets`, nunca de número fixo.
- Botão é `RectButton` do gesture-handler. Nos testes ele vira um `Pressable` (`jest.setup.js`).
- O endereço da API é o IP da rede local, fixo em `src/services/api.ts`.
- Biblioteca com código nativo pede novo build do app e, quase sempre, um dublê em `jest.setup.js`.

## Conferir

- Node 24 (`.nvmrc`): no 22 o Jest trava.
- `yarn lint && yarn typecheck && yarn test && yarn bundle:android`. O último prova que o Metro resolve os módulos.
- Nada disso abre o app. Mudança visual ou nativa só está conferida em aparelho ou emulador.
