import React, { useCallback, useRef } from 'react';
import { useNavigate, Link } from 'react-router';
import { FiMail, FiUser, FiArrowLeft } from 'react-icons/fi';
import { FormHandles } from '@unform/core';
import { Form } from '@unform/web';
import * as Yup from 'yup';

import { User, useAuth } from '../../hooks/auth';
import { useToast } from '../../hooks/toast';
import api from '../../services/api';
import getValidationErrors from '../../utils/getValidationErrors';

import Input from '../../components/Input';
import Button from '../../components/Button';
import AvatarField from './AvatarField';
import PasswordFields from './PasswordFields';
import profileSchema from './schema';
import { Container, Content } from './styles';

interface ProfileFormDTO {
  name: string;
  email: string;
  old_password: string;
  password: string;
  password_confirmation: string;
}

const Profile: React.FC = () => {
  const formRef = useRef<FormHandles>(null);
  const { addToast } = useToast();
  const navigate = useNavigate();

  const { user, updateUser } = useAuth();

  const handleSubmit = useCallback(
    async (data: ProfileFormDTO) => {
      try {
        formRef.current?.setErrors({});

        await profileSchema.validate(data, {
          abortEarly: false,
        });

        const response = await api.put<User>('/profile', data);
        updateUser(response.data);

        void navigate('/');

        addToast({
          type: 'success',
          title: 'Perfil atualizado.',
          description:
            'Suas informações do perfil foram atualizadas com sucesso!',
        });
      } catch (error) {
        if (error instanceof Yup.ValidationError) {
          const errors = getValidationErrors(error);

          formRef.current?.setErrors(errors);

          return;
        }

        addToast({
          type: 'error',
          title: 'Erro na atualização.',
          description: 'Houve um erro ao atualizar o perfil',
        });
      }
    },
    [addToast, navigate, updateUser],
  );

  return (
    <Container>
      <header>
        <div>
          <Link to='/dashboard'>
            <FiArrowLeft />
          </Link>
        </div>
      </header>

      <Content>
        <Form ref={formRef} onSubmit={handleSubmit}>
          <AvatarField />

          <h1>Meu perfil</h1>

          <Input
            name='name'
            placeholder='Nome'
            icon={FiUser}
            defaultValue={user.name}
          />
          <Input
            name='email'
            placeholder='E-mail'
            icon={FiMail}
            defaultValue={user.email}
          />

          <PasswordFields />

          <Button type='submit'>Confirmar mudanças</Button>
        </Form>
      </Content>
    </Container>
  );
};

export default Profile;
