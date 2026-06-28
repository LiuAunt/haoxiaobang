import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect({
        name: 'haoxiaobang-api',
        status: 'ok',
        scope: 'account-rental-workflow',
      });
  });

  it('/health (GET)', () => {
    return request(app.getHttpServer()).get('/health').expect(200).expect({
      status: 'ok',
      service: 'haoxiaobang-api',
    });
  });

  it('/accounts/summary (GET)', () => {
    return request(app.getHttpServer())
      .get('/accounts/summary')
      .expect(200)
      .expect((response) => {
        expect(response.body).toMatchObject({
          module: 'accounts',
          status: 'ready',
          defaultListingStatus: 'pending_review',
        });
        expect(typeof response.body.pendingReview).toBe('number');
      });
  });

  it('/orders/summary (GET)', () => {
    return request(app.getHttpServer())
      .get('/orders/summary')
      .expect(200)
      .expect((response) => {
        expect(response.body).toMatchObject({
          module: 'orders',
          status: 'ready',
          defaultOrderStatus: 'pending_group',
        });
        expect(typeof response.body.pendingGroup).toBe('number');
      });
  });

  afterAll(async () => {
    await app.close();
  });
});
