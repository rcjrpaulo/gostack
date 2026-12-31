import React, { useCallback, useRef } from 'react';
import { Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from '@react-native-vector-icons/feather/static';
import { useNavigation, StackActions } from '@react-navigation/native';
import { Form } from '@unform/mobile';
import { FormHandles } from '@unform/core';
import * as Yup from 'yup';

import AuthLayout from '../../components/AuthLayout';
import Input, { InputRef } from '../../components/Input';
import Button from '../../components/Button';
import getValidationErrors from '../../utils/getValidationErrors';
import api from '../../services/api';

import { BackToSignIn, BackToSignInText } from './styles';

interface SignUpDTO {
  name: string;
  email: string;
  password: string;
}

const signUpSchema = Yup.object().shape({
  name: Yup.string().required('Nome obrigatório'),
  email: Yup.string()
    .required('E-mail obrigatório')
    .email('Digite um e-mail válido'),
  password: Yup.string().min(6, 'Senha deve conter no mínimo 6 caracteres'),
});

const SignUp: React.FC = () => {
  const formRef = useRef<FormHandles>(null);
  const inputEmailRef = useRef<InputRef>(null);
  const inputPasswordRef = useRef<InputRef>(null);

  const navigation = useNavigation();
  const { bottom } = useSafeAreaInsets();

  const handleSignUp = useCallback(
    async (data: SignUpDTO) => {
      try {
        formRef.current?.setErrors({});

        await signUpSchema.validate(data, {
          abortEarly: false,
        });

        await api.post('/users', data);

        Alert.alert(
          'Cadastro realizado com sucesso.',
          'Você já pode fazer logon na aplicação.',
        );

        navigation.dispatch(StackActions.popTo('SignIn'));
      } catch (error) {
        if (error instanceof Yup.ValidationError) {
          const errors = getValidationErrors(error);

          formRef.current?.setErrors(errors);

          return;
        }

        Alert.alert(
          'Error ao se cadastrar.',
          'Houve uma falha ao tentar se cadastrar.',
        );
      }
    },
    [navigation],
  );

  return (
    <>
      <AuthLayout title='Crie sua conta'>
        <Form ref={formRef} onSubmit={handleSignUp}>
          <Input
            autoCapitalize='words'
            name='name'
            icon='user'
            placeholder='Nome'
            returnKeyType='next'
            onSubmitEditing={() => inputEmailRef.current?.focus()}
          />
          <Input
            ref={inputEmailRef}
            autoCorrect={false}
            autoCapitalize='none'
            keyboardType='email-address'
            name='email'
            icon='mail'
            placeholder='E-mail'
            returnKeyType='next'
            onSubmitEditing={() => inputPasswordRef.current?.focus()}
          />
          <Input
            ref={inputPasswordRef}
            secureTextEntry
            name='password'
            icon='lock'
            placeholder='Senha'
            textContentType='newPassword'
            returnKeyType='send'
            onSubmitEditing={() => formRef.current?.submitForm()}
          />
        </Form>

        <Button onPress={() => formRef.current?.submitForm()}>Cadastrar</Button>
      </AuthLayout>

      <BackToSignIn
        style={{ paddingBottom: 16 + bottom }}
        onPress={() => navigation.goBack()}
      >
        <Icon name='arrow-left' size={20} color='#fff' />
        <BackToSignInText>Voltar para logon</BackToSignInText>
      </BackToSignIn>
    </>
  );
};

export default SignUp;
