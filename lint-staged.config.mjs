import { commandsForFiles } from './scripts/projects.mjs';

export default {
  '*': files => commandsForFiles(files),
};
