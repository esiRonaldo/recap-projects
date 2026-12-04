import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../users/user.entity.js';

@Entity()
export class Auction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 120 })
  title: string;

  @Column({ length: 2000 })
  description: string;

  @Column('integer')
  startingPriceInCents: number;

  @Column('integer')
  currentPriceInCents: number;

  @Column('integer', { default: 0 })
  bidCount: number;

  @Column()
  endsAt: Date;

  @CreateDateColumn()
  createdAt: Date;

  @ManyToOne(() => User, { nullable: false })
  seller: User;

  @ManyToOne(() => User, { nullable: true })
  leadingBidder: User | null;
}
