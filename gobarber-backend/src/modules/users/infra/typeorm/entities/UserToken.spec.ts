import { getMetadataArgsStorage } from 'typeorm';

import User from './User';
import UserToken from './UserToken';

describe('UserToken', () => {
  it('should be saved in the user_tokens table', () => {
    const [table] = getMetadataArgsStorage().tables.filter(
      ({ target }) => target === UserToken,
    );

    expect(table.name).toBe('user_tokens');
  });

  it('should link the token to a user through the column user_id', () => {
    const relation = getMetadataArgsStorage().relations.find(
      ({ target }) => target === UserToken,
    );
    const joinColumn = getMetadataArgsStorage().joinColumns.find(
      ({ target }) => target === UserToken,
    );

    expect(relation?.propertyName).toBe('user');
    expect(relation?.relationType).toBe('many-to-one');
    expect((relation?.type as () => unknown)()).toBe(User);
    expect(joinColumn?.name).toBe('user_id');
  });

  it('should generate the token as a UUID', () => {
    const generation = getMetadataArgsStorage().generations.find(
      ({ target, propertyName }) =>
        target === UserToken && propertyName === 'token',
    );

    expect(generation?.strategy).toBe('uuid');
  });
});
