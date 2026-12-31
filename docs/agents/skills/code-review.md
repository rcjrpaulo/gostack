# Guia: revisar uma mudança

Revise só o que o diff altera. Problema antigo entra apenas quando a mudança depende dele ou o piora.

## Como revisar

1. Leia `AGENTS.md` e os arquivos de `docs/agents/` do que foi tocado.
2. Leia primeiro os testes: eles dizem o que a mudança promete.
3. Leia a implementação procurando onde ela descumpre a promessa: entrada vazia, erro, repetição, limite, concorrência.
4. Confirme cada achado no código. Sem um exemplo concreto do que dá errado, não reporte.

## Checklist

- **Comportamento:** faz o que diz? O que já funcionava continua funcionando?
- **Arquitetura:** respeita as camadas e o sentido das dependências de `architecture.md`?
- **Testes:** falhariam se o código estivesse errado? Cobrem erro e borda? Há teste pulado?
- **Segurança:** entrada externa validada, saída escapada, nenhum segredo ou dado pessoal exposto?
- **Legibilidade:** nomes claros, funções com um papel só, nada morto ou duplicado?

## Classificação

- **Bloqueante:** bug, regressão, falha de segurança, restrição absoluta violada, lógica nova sem teste.
- **Sugestão:** melhora a leitura sem mudar comportamento. Não impede a entrega.

Para cada achado: arquivo e linha, o que está errado, em que situação aparece e como corrigir. Não achou nada? "Sem bloqueantes" é uma resposta completa.
