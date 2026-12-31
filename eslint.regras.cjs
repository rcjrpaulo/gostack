// Regras comuns aos oito projetos. Este arquivo não importa nada de propósito:
// cada projeto tem as próprias dependências (e a própria versão do ESLint), então
// aqui só ficam regras do núcleo do ESLint. Plugins ficam no config de cada projeto.
const limites = {
  complexity: ['error', 15],
  'max-depth': ['error', 4],
  'max-lines': [
    'error',
    { max: 400, skipBlankLines: true, skipComments: true },
  ],
  'max-lines-per-function': [
    'error',
    { max: 80, skipBlankLines: true, skipComments: true },
  ],
};

module.exports = {
  // Entram depois das configurações recomendadas e antes do Prettier.
  regrasComuns: {
    'no-var': 'error',
    'prefer-const': 'error',
    eqeqeq: ['error', 'always', { null: 'ignore' }],
    'no-eval': 'error',
    'no-implied-eval': 'error',
    'no-new-func': 'error',
    ...limites,
  },
  // Só para código que roda no navegador ou no aparelho. Nas APIs o console é o log.
  regrasDeTela: { 'no-console': 'error' },
  // Testes descrevem muitos casos seguidos: o tamanho não vale para eles.
  regrasDeTeste: { 'max-lines': 'off', 'max-lines-per-function': 'off' },
  // Projetos com typescript-eslint: dublês e corpos de resposta não têm tipo exato nos testes.
  regrasDeTesteTipado: {
    'max-lines': 'off',
    'max-lines-per-function': 'off',
    '@typescript-eslint/no-unsafe-argument': 'off',
    '@typescript-eslint/no-unsafe-assignment': 'off',
    '@typescript-eslint/no-unsafe-call': 'off',
    '@typescript-eslint/no-unsafe-member-access': 'off',
    '@typescript-eslint/no-unsafe-return': 'off',
    '@typescript-eslint/require-await': 'off',
    '@typescript-eslint/unbound-method': 'off',
  },
};
