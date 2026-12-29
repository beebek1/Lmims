import { Column, Entity, OneToMany } from 'typeorm';
import { PrimaryGeneratedColumn } from 'typeorm/browser/index.js';
import { Village } from './village.entity.js';

@Entity('gabisas')
export class Gabisa {
  @PrimaryGeneratedColumn({ name: 'gabisa_id' })
  id: number;

  @Column({ type: 'varchar', unique: true })
  name: string;

  @Column({ name: 'last_member_number', type: 'int', default: 0 })
  lastMemberNumber: number;

  @OneToMany(() => Village, (village) => village.gabisa)
  villages: Village[];
}
