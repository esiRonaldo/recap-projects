import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

describe('RetroBid (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    process.env.DATABASE_PATH = ':memory:';
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('GET /auctions works without a token', () => {
    return request(app.getHttpServer()).get('/auctions').expect(200).expect([]);
  });

  it('GET /me/bids answers 401 without a token', () => {
    return request(app.getHttpServer()).get('/me/bids').expect(401);
  });

  afterEach(async () => {
    await app.close();
  });
});
