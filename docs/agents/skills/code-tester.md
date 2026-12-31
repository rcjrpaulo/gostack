# Guia: testar código que já existe

O objetivo é proteger comportamento, não aumentar um número. A implementação não muda aqui.

1. Leia `docs/agents/testing.md` e o código alvo. Liste os comportamentos: caminho feliz, erros, bordas.
2. Veja no relatório de cobertura o que nenhum teste executa e, nos testes atuais, o que é executado sem ser verificado.
3. Comece pelo que mais dói se quebrar: regra de negócio, dinheiro, dados gravados, permissão.
4. Escreva um cenário por teste, com nome que diga o comportamento e a condição.
5. Prove que o teste serve: estrague a implementação de propósito, veja falhar, desfaça.
6. Achou um bug? Não escreva um teste que o oficialize. Relate com a reprodução e combine a correção.

Não use: teste sem verificação, simulação da própria unidade testada, espera por tempo fixo, comentário para excluir da cobertura sem o motivo escrito ao lado.
