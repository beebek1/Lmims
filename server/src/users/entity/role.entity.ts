import { Column, Entity } from 'typeorm';
import { PrimaryGeneratedColumn } from 'typeorm/browser/index.js';

export enum Roles {
  Admin = 'admin',
  Executive = 'executive',
  Member = 'member',
  Developer = 'developer',
}

@Entity('roles')
export class Role {
  @PrimaryGeneratedColumn({ name: 'role_id' })
  id: number;

  @Column({ type: 'varchar', unique: true })
  name: string;
}
