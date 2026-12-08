import { APIRequestContext } from '@playwright/test';
import { UserPayload } from '../test-data/userFactory';

export interface ApiStatusResponse {
  responseCode: number;
  message: string;
}

export class AuthApiClient {
  constructor(private readonly request: APIRequestContext) {}

  async createAccount(user: UserPayload): Promise<ApiStatusResponse> {
    const response = await this.request.post('/api/createAccount', {
      form: { ...user },
    });
    return response.json();
  }

  async verifyLogin(email: string, password: string): Promise<ApiStatusResponse> {
    const response = await this.request.post('/api/verifyLogin', {
      form: { email, password },
    });
    return response.json();
  }

  async deleteAccount(email: string, password: string): Promise<ApiStatusResponse> {
    const response = await this.request.delete('/api/deleteAccount', {
      form: { email, password },
    });
    return response.json();
  }
}