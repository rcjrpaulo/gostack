import { MigrationInterface, QueryRunner, TableIndex } from 'typeorm';

/**
 * A provider serves one person per hour. Only the database guarantees that when two requests arrive together.
 * If there are duplicate hours already, the migration fails without deleting anything: resolve them and run it again.
 */
export default class AddUniqueProviderDateToAppointments1798675200000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createIndex(
      'appointments',
      new TableIndex({
        name: 'AppointmentProviderDate',
        columnNames: ['provider_id', 'date'],
        isUnique: true,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropIndex('appointments', 'AppointmentProviderDate');
  }
}
