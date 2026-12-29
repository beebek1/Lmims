import { Column, Entity, JoinColumn, OneToOne } from 'typeorm';
import type { Relation } from 'typeorm';
import { PrimaryGeneratedColumn } from 'typeorm/browser/index.js';
import { User } from './user.entity.js';

@Entity('families')
export class Family {
  @PrimaryGeneratedColumn({ name: 'family_id' })
  id: number;

  @Column({ type: 'varchar' })
  name: string;

  @OneToOne(() => User, { nullable: false })
  @JoinColumn({ name: 'family_head_id' })
  familyHead: Relation<User>;
}
