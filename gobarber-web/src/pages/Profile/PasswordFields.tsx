import React from 'react';
import { FiLock } from 'react-icons/fi';

import Input from '../../components/Input';

const PasswordFields: React.FC = () => (
  <>
    <Input
      containerStyle={{ marginTop: 24 }}
      name='old_password'
      type='password'
      placeholder='Senha atual'
      icon={FiLock}
    />

    <Input
      name='password'
      type='password'
      placeholder='Nova senha'
      icon={FiLock}
    />

    <Input
      name='password_confirmation'
      type='password'
      placeholder='Confirmar senha'
      icon={FiLock}
    />
  </>
);

export default PasswordFields;
