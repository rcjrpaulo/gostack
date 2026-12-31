import { MigrationInterface, QueryRunner, TableIndex } from 'typeorm';

/**
 * Um prestador atende uma pessoa por horário. Só o banco garante isso quando dois pedidos chegam juntos.
 * Se já houver horário repetido, a migration falha sem apagar nada: resolva os repetidos e rode de novo.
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
