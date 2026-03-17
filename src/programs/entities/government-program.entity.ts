import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { ProgramApplication } from './program-application.entity';

@Entity('government_programs')
export class GovernmentProgram {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column('text')
  description: string;

  @Column()
  deadline: Date;

  @Column('text')
  benefits: string;

  @Column('text')
  eligibility: string;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @OneToMany(() => ProgramApplication, app => app.program)
  applications: ProgramApplication[];
}