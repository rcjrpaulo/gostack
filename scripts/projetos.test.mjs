import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';

import {
  comandosParaArquivos,
  lerArgumentos,
  montarTarefas,
  projetos,
  raiz,
} from './projetos.mjs';

describe('lista de projetos', () => {
  it('tem todas as pastas da raiz que são um projeto', () => {
    const pastas = readdirSync(raiz).filter(pasta =>
      existsSync(path.join(raiz, pasta, 'package.json')),
    );

    assert.deepEqual([...projetos].sort(), pastas.sort());
  });

  it('todo projeto tem os scripts obrigatórios', () => {
    const obrigatorios = ['lint', 'format:check', 'test', 'coverage'];
    const tarefas = montarTarefas({
      scripts: obrigatorios,
      escolhidos: projetos,
    });

    assert.equal(tarefas.length, projetos.length * obrigatorios.length);
  });
});

describe('lerArgumentos', () => {
  it('usa todos os projetos quando não há filtro', () => {
    assert.deepEqual(lerArgumentos(['lint', 'build']), {
      scripts: ['lint', 'build'],
      escolhidos: projetos,
    });
  });

  it('aceita o filtro em qualquer posição', () => {
    assert.deepEqual(lerArgumentos(['--so=mobile,backend', 'lint']), {
      scripts: ['lint'],
      escolhidos: ['mobile', 'backend'],
    });
  });

  it('recusa projeto que não existe e chamada sem script', () => {
    assert.throws(() => lerArgumentos(['lint', '--so=mobil']), /mobil/);
    assert.throws(() => lerArgumentos(['--so=mobile']), /Diga qual script/);
  });
});

describe('montarTarefas', () => {
  const scripts = { backend: { lint: '' }, frontend: { lint: '', build: '' } };
  const lerScripts = projeto => scripts[projeto] ?? {};

  it('recusa script que nenhum projeto tem', () => {
    assert.throws(
      () =>
        montarTarefas(
          { scripts: ['lnit'], escolhidos: ['backend'] },
          lerScripts,
        ),
      /lnit/,
    );
  });

  it('pula o script que o projeto não tem', () => {
    assert.deepEqual(
      montarTarefas(
        { scripts: ['lint', 'build'], escolhidos: ['backend', 'frontend'] },
        lerScripts,
      ),
      [
        { projeto: 'backend', script: 'lint' },
        { projeto: 'frontend', script: 'lint' },
        { projeto: 'frontend', script: 'build' },
      ],
    );
  });
});

describe('comandosParaArquivos', () => {
  const em = arquivo => path.join(raiz, arquivo);

  it('usa as ferramentas do projeto, com caminhos relativos a ele', () => {
    assert.deepEqual(comandosParaArquivos([em('gobarber-web/src/App.tsx')]), [
      'yarn -s --cwd gobarber-web prettier --write --ignore-unknown --ignore-path ../.prettierignore "src/App.tsx"',
      'yarn -s --cwd gobarber-web eslint --fix --no-warn-ignored "src/App.tsx"',
    ]);
  });

  it('não confunde frontend com backend nem chama o ESLint para JSON', () => {
    const comandos = comandosParaArquivos([
      em('gobarber-backend/tsconfig.json'),
      em('backend/src/app.js'),
    ]);

    assert.equal(comandos.length, 3);
    assert.match(comandos[0], /--cwd backend prettier .*"src\/app.js"$/);
    assert.match(comandos[1], /--cwd backend eslint .*"src\/app.js"$/);
    assert.match(
      comandos[2],
      /--cwd gobarber-backend prettier .*"tsconfig.json"$/,
    );
  });

  it('usa o Prettier da raiz para arquivo fora dos projetos', () => {
    assert.deepEqual(comandosParaArquivos([em('eslint.regras.cjs')]), [
      'prettier --write --ignore-unknown "eslint.regras.cjs"',
    ]);
  });
});
