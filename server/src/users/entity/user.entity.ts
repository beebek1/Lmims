import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  RelationId,
  UpdateDateColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { Village } from './village.entity.js';
import { Family } from './family.entity.js';
import { Role } from './role.entity.js';
import { USState } from '../../common/enum/us-state.enum.js';

@Entity('users')
export class User {
  @PrimaryColumn({ name: 'member_id', type: 'varchar' })
  memberId: string;

  @Column({ name: 'profile_url', type: 'varchar', nullable: true })
  photoUrl: string;

  @Column({ name: 'full_name', type: 'varchar' })
  fullName: string;

  @Column({ type: 'date' })
  dob: Date;

  @Column({ type: 'varchar', unique: true })
  email: string;

  @Column({ name: 'phone_number', type: 'varchar' })
  phoneNumber: string;

  @Column({ name: 'us_state', type: 'varchar', enum: USState })
  usState: USState;

  @Column({ name: 'us_street_address', type: 'varchar' })
  usStreetAddress: string;

  @Column({ type: 'varchar', nullable: true })
  apartment: string | null;

  @Column({ type: 'varchar' })
  city: string;

  @Column({ type: 'varchar' })
  zip: string;

  @ManyToOne(() => Village, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'village_id' })
  village: Relation<Village> | null;

  @RelationId((user: User) => user.village)
  villageId: number | null;

  @ManyToOne(() => Family, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'family_id' })
  family: Relation<Family> | null;

  @RelationId((user: User) => user.family)
  familyId: number | null;

  @ManyToOne(() => Role)
  @JoinColumn({ name: 'role_id' })
  role: Relation<Role>;

  @RelationId((user: User) => user.role)
  roleId: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
