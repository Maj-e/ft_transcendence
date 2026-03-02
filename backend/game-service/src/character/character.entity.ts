import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('characters')
export class CharacterEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column()
  className: string;

  @Column()
  userId: string;

  @Column({ nullable: true })
  coalition: string | null;

  @Column({ nullable: true })
  coalitionColor: string | null;

  @Column()
  str: number;

  @Column()
  dex: number;

  @Column()
  int: number;

  @Column()
  con: number;

  @Column()
  melee: number;

  @Column()
  ranged: number;

  @Column()
  magic: number;

  @Column()
  maxHP: number;

  @Column()
  currentHP: number;

  @Column()
  magicPoints: number;

  @Column()
  maxCustomizationPoints: number;

  @Column()
	currentCustomizationPoints: number;

  @Column('simple-array')
  talents: string[];

  @Column('simple-array', { nullable: true })
  inventory: string[];

  @Column('simple-array', { nullable: true })
  spells: string[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
