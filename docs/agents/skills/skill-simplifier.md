# Guia: simplificar a documentação de agentes

Vale para `AGENTS.md`, `docs/agents/` e `.claude/skills/`. Não é sobre o código do projeto.

1. Confira cada afirmação com o repositório: caminho, comando, limite, versão. O que não bate é corrigido ou sai.
2. Remova o que aparece em dois lugares. Regra geral fica no `AGENTS.md`; detalhe, no arquivo do tema.
3. Remova o que qualquer agente já faria sem ler. Fica o que é próprio deste projeto.
4. Troque texto abstrato por um exemplo real do código.
5. `.claude/skills/*/SKILL.md` só aponta para o guia: o procedimento mora em `docs/agents/skills/`.

Mostre o que saiu e por quê. Não remova uma restrição absoluta sem confirmação.
