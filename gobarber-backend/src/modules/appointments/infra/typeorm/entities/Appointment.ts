import {
  Entity,
  Index,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import User from '@modules/users/infra/typeorm/entities/User';

@Entity('appointments')
@Index('AppointmentProviderDate', ['provider_id', 'date'], { unique: true })
class Appointment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  provider_id: string;

  @Column()
  user_id: string;

  @Column('timestamp with time zone')
  date: Date;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  // Relationships
  @ManyToOne(() => User) // sets the cardinality of the relationship
  @JoinColumn({ name: 'provider_id' }) // informa qual coluna identfica o relacionamento
  provider: User;

  @ManyToOne(() => User) // sets the cardinality of the relationship
  @JoinColumn({ name: 'user_id' }) // informa qual coluna identfica o relacionamento
  user: User;
}

export default Appointment;
