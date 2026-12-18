import { test, expect, request } from '@playwright/test';
import { AuthApiClient } from '../../api/AuthApiClient';
import { createRandomUser } from '../../test-data/userFactory';

test.describe('Account Lifecycle REST API', () => {
  test('API-03: create, verify login, and delete user account via API', async ({ request }) => {
    const authApi = new AuthApiClient(request);
    const user = createRandomUser();

    const createRes = await authApi.createAccount(user);
    expect(createRes.responseCode).toBe(201);
    expect(createRes.message).toBe('User created!');

    const loginRes = await authApi.verifyLogin(user.email, user.password);
    expect(loginRes.responseCode).toBe(200);
    expect(loginRes.message).toBe('User exists!');

    const deleteRes = await authApi.deleteAccount(user.email, user.password);
    expect(deleteRes.responseCode).toBe(200);
    expect(deleteRes.message).toBe('Account deleted!');

    const verifyDeletedRes = await authApi.verifyLogin(user.email, user.password);
    expect(verifyDeletedRes.responseCode).toBe(404);
    expect(verifyDeletedRes.message).toBe('User not found!');
  });
});