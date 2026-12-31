# Guia: implementar uma mudança

## Antes de escrever

1. Há um plano aprovado nesta conversa? Ele define o escopo. Descobriu que uma premissa estava errada? Pare e avise.
2. Leia o `AGENTS.md` e os arquivos de `docs/agents/` do que será tocado.
3. Rode os testes antes de mudar qualquer coisa, para conhecer o ponto de partida.
4. Falta uma informação que muda o comportamento? Pergunte em vez de escolher por conta própria.

## Durante

- **Menor mudança que resolve.** Sem renomear, reorganizar ou atualizar dependência de carona. Problema achado no caminho é relatado, não consertado no mesmo commit.
- Siga a estrutura e os nomes dos arquivos vizinhos.
- Escreva o teste junto. Em correção de bug, o teste que reproduz o erro vem primeiro e precisa falhar antes do conserto.
- Teste antigo quebrou? Descubra se quem está errado é o teste ou o código antes de mexer em qualquer um dos dois.
- Comentário explica o porquê. O nome explica o quê.

## Antes de entregar

1. Rode os comandos de verificação do `AGENTS.md` (seção "Comandos").
2. Use a mudança de verdade: abra a tela, chame a rota ou rode o comando. Teste verde não substitui isso.
3. Revise o próprio diff com `code-review.md` e corrija os bloqueantes.
4. Relate o que foi feito, o que foi verificado e o que **não** foi.
