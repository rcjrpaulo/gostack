import styled from 'styled-components/native';
import { Platform } from 'react-native';

export const KeyboardAvoidingView = styled.KeyboardAvoidingView`
  flex: 1;
  justify-content: center;
  align-items: center;
  flex-direction: row;
`;

export const Container = styled.View`
  align-items: center;
  justify-content: center;
  padding: 0 30px ${Platform.OS === 'android' ? 70 : 40}px;
`;

export const Title = styled.Text`
  font-size: 24px;
  color: #f4ede8;
  font-family: 'RobotoSlab-Medium';
  margin: 64px 0 24px;
`;
