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

  async function getToken(username: string): Promise<string> {
    const password = 'a-long-password-123';
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ username, password })
      .expect(201);
    const login = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ username, password })
      .expect(200);
    return login.body.accessToken;
  }

  it('of two equal bids at once, one answers 201 and the other 409', async () => {
    const seller = await getToken('seller');
    const alice = await getToken('alice');
    const bob = await getToken('bob');

    const auction = await request(app.getHttpServer())
      .post('/auctions')
      .set('Authorization', `Bearer ${seller}`)
      .send({
        title: 'Game Boy',
        description: 'Works fine',
        startingPriceInCents: 5000,
      })
      .expect(201);
    const id = auction.body.id;

    const [first, second] = await Promise.all([
      request(app.getHttpServer())
        .post(`/auctions/${id}/bids`)
        .set('Authorization', `Bearer ${alice}`)
        .send({ amountInCents: 6000 }),
      request(app.getHttpServer())
        .post(`/auctions/${id}/bids`)
        .set('Authorization', `Bearer ${bob}`)
        .send({ amountInCents: 6000 }),
    ]);
    const statuses = [first.status, second.status];
    expect(statuses).toContain(201);
    expect(statuses).toContain(409);

    const bids = await request(app.getHttpServer()).get(`/auctions/${id}/bids`);
    expect(bids.body).toHaveLength(1);
    expect(bids.body[0].amountInCents).toBe(6000);
  });

  afterEach(async () => {
    await app.close();
  });
});
