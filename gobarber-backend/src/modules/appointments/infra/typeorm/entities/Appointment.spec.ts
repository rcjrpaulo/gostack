import { getMetadataArgsStorage } from 'typeorm';

import User from '@modules/users/infra/typeorm/entities/User';
import Appointment from './Appointment';

const relations = getMetadataArgsStorage().relations.filter(
  relation => relation.target === Appointment,
);

const joinColumns = getMetadataArgsStorage().joinColumns.filter(
  joinColumn => joinColumn.target === Appointment,
);

describe('Appointment', () => {
  it('should be saved in the appointments table', () => {
    const [table] = getMetadataArgsStorage().tables.filter(
      ({ target }) => target === Appointment,
    );

    expect(table.name).toBe('appointments');
  });

  it.each([
    ['provider', 'provider_id'],
    ['user', 'user_id'],
  ])('should link %s to a user through the column %s', (property, column) => {
    const relation = relations.find(
      ({ propertyName }) => propertyName === property,
    );
    const joinColumn = joinColumns.find(
      ({ propertyName }) => propertyName === property,
    );

    expect(relation?.relationType).toBe('many-to-one');
    expect((relation?.type as () => unknown)()).toBe(User);
    expect(joinColumn?.name).toBe(column);
  });

  it('should save the date with time zone', () => {
    const column = getMetadataArgsStorage().columns.find(
      ({ target, propertyName }) =>
        target === Appointment && propertyName === 'date',
    );

    expect(column?.options.type).toBe('timestamp with time zone');
  });
});
