// Lista dos projetos e regras para rodar um script do package.json em cada um.
// Não são workspaces do Yarn de propósito: juntar as dependências mudaria a
// resolução dos apps React Native. Cada projeto continua com o seu yarn.lock.
import { readFileSync } from 'node:fs';
import path from 'node:path';

export const raiz = path.resolve(import.meta.dirname, '..');

export const projetos = [
  'backend',
  'frontend',
  'mobile',
  'typescript',
  'primeiro-projeto-react',
  'gobarber-backend',
  'gobarber-web',
  'gobarber-app',
];

/** Separa os scripts pedidos e o filtro `--so=projeto,projeto`. */
export function lerArgumentos(argumentos) {
  const filtro = argumentos.find(arg => arg.startsWith('--so='));
  const scripts = argumentos.filter(arg => arg !== filtro);
  const escolhidos = filtro
    ? filtro.slice('--so='.length).split(',')
    : projetos;
  const desconhecidos = escolhidos.filter(nome => !projetos.includes(nome));

  if (!scripts.length) {
    throw new Error('Diga qual script rodar. Exemplo: yarn projetos lint');
  }

  if (desconhecidos.length) {
    throw new Error(`Projeto desconhecido: ${desconhecidos.join(', ')}`);
  }

  return { scripts, escolhidos };
}

const scriptsDoProjeto = projeto =>
  JSON.parse(readFileSync(path.join(raiz, projeto, 'package.json'), 'utf8'))
    .scripts;

/**
 * Tarefas a rodar: só entra o script que o projeto tem. Script que nenhum
 * projeto tem é erro de digitação e não pode passar como se tivesse dado certo.
 */
export function montarTarefas(
  { scripts, escolhidos },
  lerScripts = scriptsDoProjeto,
) {
  const inexistentes = scripts.filter(
    script => !projetos.some(projeto => script in lerScripts(projeto)),
  );

  if (inexistentes.length) {
    throw new Error(`Nenhum projeto tem o script: ${inexistentes.join(', ')}`);
  }

  return escolhidos.flatMap(projeto => {
    const disponiveis = lerScripts(projeto);

    return scripts
      .filter(script => script in disponiveis)
      .map(script => ({ projeto, script }));
  });
}

/**
 * Comandos do lint-staged: cada arquivo é conferido com as ferramentas do
 * próprio projeto. Arquivo da raiz usa o Prettier da raiz.
 */
export function comandosParaArquivos(arquivos) {
  const caminhos = lista => lista.map(arquivo => `"${arquivo}"`).join(' ');
  const relativos = arquivos.map(arquivo => path.relative(raiz, arquivo));

  const porProjeto = projetos.flatMap(projeto => {
    const doProjeto = relativos
      .filter(arquivo => arquivo.startsWith(`${projeto}/`))
      .map(arquivo => path.relative(projeto, arquivo));

    if (!doProjeto.length) {
      return [];
    }

    const codigo = doProjeto.filter(arquivo => /\.[cm]?[jt]sx?$/.test(arquivo));

    return [
      `yarn -s --cwd ${projeto} prettier --write --ignore-unknown --ignore-path ../.prettierignore ${caminhos(doProjeto)}`,
      ...(codigo.length
        ? [
            `yarn -s --cwd ${projeto} eslint --fix --no-warn-ignored ${caminhos(codigo)}`,
          ]
        : []),
    ];
  });

  const daRaiz = relativos.filter(
    arquivo => !projetos.some(projeto => arquivo.startsWith(`${projeto}/`)),
  );

  return [
    ...porProjeto,
    ...(daRaiz.length
      ? [`prettier --write --ignore-unknown ${caminhos(daRaiz)}`]
      : []),
  ];
}
