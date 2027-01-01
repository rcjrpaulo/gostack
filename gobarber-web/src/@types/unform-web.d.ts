// The published typings of @unform/web 2.1.6 (the latest version, from 2021) were
// generated with the React 16 types and do not compile with the React 19 types.
// This file replaces the typings only (see "paths" in tsconfig.json); the code
// that runs is still the one from the package.
import type { ForwardRefExoticComponent, RefAttributes } from 'react';
import type { FormHandles, FormProps } from '@unform/core';

export declare const Form: ForwardRefExoticComponent<
  Omit<FormProps, 'ref'> & RefAttributes<FormHandles>
>;
