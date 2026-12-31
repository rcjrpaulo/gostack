import { comandosParaArquivos } from './scripts/projetos.mjs';

export default {
  '*': arquivos => comandosParaArquivos(arquivos),
};
