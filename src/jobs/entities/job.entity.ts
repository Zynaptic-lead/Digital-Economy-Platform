import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, OneToMany } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { JobApplication } from './job-application.entity';

@Entity('jobs')
export class Job {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User)
  user: User;

  @Column()
  userId: number;

  @Column()
  title: string;

  @Column('text')
  description: string;

  @Column()
  skillRequired: string;

  @Column()
  location: string;

  @Column({ nullable: true })
  salary: string;

  @Column()
  contactPhone: string;

  @Column({ default: 'open' })
  status: string;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @OneToMany(() => JobApplication, app => app.job)
  applications: JobApplication[];
}