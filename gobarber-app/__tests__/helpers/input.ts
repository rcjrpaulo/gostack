import { TextInput } from 'react-native';

type NativeMethod = 'focus' | 'clear' | 'setNativeProps';

// In Jest every TextInput shares the same mocked native methods.
const nativeMethods = TextInput.prototype as unknown as Record<
  NativeMethod,
  jest.Mock
>;

/** Placeholders of the TextInputs on which the native `method` was called, in call order. */
export function inputsCalledWith(method: NativeMethod): string[] {
  return nativeMethods[method].mock.contexts.map(
    input => input.props.placeholder,
  );
}

/** Arguments of every call of the native `method`. */
export function callsOf(method: NativeMethod): unknown[][] {
  return nativeMethods[method].mock.calls;
}
