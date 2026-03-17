import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { GovernmentProgram } from './government-program.entity';
import { User } from '../../users/entities/user.entity';

@Entity('program_applications')
export class ProgramApplication {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => GovernmentProgram)
  @JoinColumn({ name: 'programId' })
  program: GovernmentProgram;

  @Column()
  programId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  userId: number;

  @Column('text', { nullable: true })
  message: string;

  @Column({ default: 'pending' })
  status: string;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  appliedAt: Date;
}