import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  Unique,
} from 'typeorm';
import { PrimaryGeneratedColumn } from 'typeorm/browser/index.js';
import { Gabisa } from './gabisa.entity.js';
import { User } from './user.entity.js';

@Entity('villages')
@Unique(['name', 'gabisa'])
export class Village {
  @PrimaryGeneratedColumn({ name: 'village_id' })
  id: number;

  @Column({ type: 'varchar' })
  name: string;

  @ManyToOne(() => Gabisa, (gabisa) => gabisa.villages)
  @JoinColumn({ name: 'gabisa_id' })
  gabisa: Gabisa;

  @OneToMany(() => User, (user) => user.village)
  users: User[];
}
