import React, { ChangeEvent, useCallback } from 'react';
import { FiCamera } from 'react-icons/fi';

import { User, useAuth } from '../../hooks/auth';
import { useToast } from '../../hooks/toast';
import api from '../../services/api';

import { AvatarInput } from './styles';

/** Profile photo: the chosen image is uploaded right away, without waiting for the form. */
const AvatarField: React.FC = () => {
  const { user, updateUser } = useAuth();
  const { addToast } = useToast();

  const handleAvatarChange = useCallback(
    async (e: ChangeEvent<HTMLInputElement>) => {
      if (e.target.files) {
        const data = new FormData();

        data.append('avatar', e.target.files[0]);

        const response = await api.patch<User>('/users/avatar', data);

        updateUser(response.data);

        addToast({
          type: 'success',
          title: 'Avatar atualizado',
        });
      }
    },
    [addToast, updateUser],
  );

  return (
    <AvatarInput>
      <img src={user.avatar_url} alt={user.name} />
      <label htmlFor='avatar'>
        <FiCamera />

        <input
          type='file'
          id='avatar'
          onChange={handleAvatarChange}
          accept='image/*'
        />
      </label>
    </AvatarInput>
  );
};

export default AvatarField;
