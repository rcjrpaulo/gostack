import * as Yup from 'yup';

const isFilled = (value: string): boolean => !!value.length;

/** A nova senha e a confirmação só são exigidas quando a senha atual é preenchida. */
const profileSchema = Yup.object().shape({
  name: Yup.string().required('Nome obrigatório'),
  email: Yup.string()
    .required('E-mail obrigatório')
    .email('Digite um e-mail válido'),
  old_password: Yup.string(),
  password: Yup.string().when('old_password', {
    is: isFilled,
    then: schema => schema.required('Campo obrigatório'),
  }),
  password_confirmation: Yup.string()
    .when('old_password', {
      is: isFilled,
      then: schema => schema.required('Campo obrigatório'),
    })
    .oneOf([Yup.ref('password')], 'Confirmação incorreta'),
});

export default profileSchema;
