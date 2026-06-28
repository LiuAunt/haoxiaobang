import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getStatus() {
    return {
      name: 'haoxiaobang-api',
      status: 'ok',
      scope: 'account-rental-workflow',
    };
  }
}
