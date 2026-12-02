import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { User } from './user.entity.js';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly users: Repository<User>,
  ) {}

  findByUsername(username: string): Promise<User | null> {
    return this.users.findOneBy({ username });
  }

  create(username: string, passwordHash: string): Promise<User> {
    const user = this.users.create({ username, passwordHash });
    return this.users.save(user);
  }
}
