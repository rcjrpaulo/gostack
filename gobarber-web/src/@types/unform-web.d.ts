// As tipagens publicadas do @unform/web 2.1.6 (última versão, de 2021) foram
// geradas com os tipos do React 16 e não compilam com os tipos do React 19.
// Este arquivo substitui só a tipagem (ver "paths" no tsconfig.json); o código
// executado continua sendo o do pacote.
import type { ForwardRefExoticComponent, RefAttributes } from 'react';
import type { FormHandles, FormProps } from '@unform/core';

export declare const Form: ForwardRefExoticComponent<
  Omit<FormProps, 'ref'> & RefAttributes<FormHandles>
>;
