import React from 'react';
import { Image, Platform, ScrollView, View } from 'react-native';

import logoImg from '../../assets/logo.png';

import { Container, KeyboardAvoidingView, Title } from './styles';

interface AuthLayoutProps {
  title: string;
}

/** Frame of the login and sign-up screens: logo, title and form above the keyboard. */
const AuthLayout: React.FC<React.PropsWithChildren<AuthLayoutProps>> = ({
  title,
  children,
}) => (
  <KeyboardAvoidingView
    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    enabled
  >
    <ScrollView keyboardShouldPersistTaps='handled'>
      <Container>
        <Image source={logoImg} />
        <View>
          <Title>{title}</Title>
        </View>

        {children}
      </Container>
    </ScrollView>
  </KeyboardAvoidingView>
);

export default AuthLayout;
