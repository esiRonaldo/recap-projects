import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../users/user.entity.js';
import { Auction } from './auction.entity.js';

@Entity()
export class Bid {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('integer')
  amountInCents: number;

  @CreateDateColumn()
  createdAt: Date;

  @ManyToOne(() => Auction, { nullable: false })
  auction: Auction;

  @ManyToOne(() => User, { nullable: false })
  bidder: User;
}
