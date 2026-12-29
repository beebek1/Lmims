import {
  Column,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { User } from '../../users/entity/user.entity.js';

@Entity('auth_credentials')
export class AuthCredentials {
  @PrimaryGeneratedColumn({ name: 'auth_credential_id' })
  authCredentialsId: number;

  @OneToOne(() => User)
  @JoinColumn({
    name: 'member_id',
    referencedColumnName: 'memberId',
  })
  user: Relation<User>;

  @Column({ type: 'varchar' })
  password: string;

  @Column({ type: 'varchar', nullable: true })
  verificationToken: string | null;

  @Column({ type: 'timestamp', nullable: true })
  tokenExpires: Date | null;
}
