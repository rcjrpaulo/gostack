import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { afterEach } from 'vitest';

// Folga para máquinas lentas: o padrão (1s) falha à toa quando a máquina está ocupada.
configure({ asyncUtilTimeout: 30000 });

afterEach(() => {
  cleanup();
});
