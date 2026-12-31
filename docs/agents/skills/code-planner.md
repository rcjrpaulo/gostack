# Guia: planejar uma mudança

O resultado deste guia é um plano curto, que a pessoa responsável aprova antes de existir código. Não escreva implementação aqui.

## Passos

1. Leia o `AGENTS.md` inteiro e, pela tabela do topo, os arquivos de `docs/agents/` ligados ao pedido.
2. Localize no código o que o pedido toca: quem chama, quem é chamado, quais testes descrevem o comportamento atual.
3. Separe o que você **confirmou no código** do que está **supondo**. Suposição que muda o plano vira pergunta.
4. Procure algo pronto antes de propor algo novo (função, componente, classe, fixture de teste).

## Formato do plano

- **Objetivo:** uma ou duas frases.
- **Fora do escopo:** o que alguém poderia esperar e não será feito.
- **Mudanças por camada:** arquivo, o que muda e por quê, na ordem de execução.
- **Testes:** cenários de sucesso, erro e borda, e em que nível (unidade, integração, ponta a ponta).
- **Riscos:** contrato público, dados já gravados, publicação, compatibilidade.
- **Perguntas em aberto:** se houver, o plano ainda não está pronto para ser aprovado.

O tamanho acompanha a mudança: trocar um texto não precisa de todas as seções. Se o pedido exigir uma estrutura que o projeto ainda não tem, diga isso às claras: é decisão de quem aprova.
