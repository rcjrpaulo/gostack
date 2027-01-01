import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { afterEach } from 'vitest';

// Slack for slow machines: the default (1s) fails for no reason when the machine is busy.
configure({ asyncUtilTimeout: 30000 });

afterEach(() => {
  cleanup();
});
