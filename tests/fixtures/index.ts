import { test as base, expect } from '@playwright/test';
import { AuthApiClient } from '../../api/AuthApiClient';
import { createRandomUser, type UserPayload } from '../../test-data/userFactory';

type UserFixtures = {
	registeredUser: UserPayload;
};

export const test = base.extend<UserFixtures>({
	registeredUser: async ({ request }, use) => {
		const api = new AuthApiClient(request);
		const user = createRandomUser();
		const createRes = await api.createAccount(user);

		expect(createRes.responseCode).toBe(201);
		expect(createRes.message).toBe('User created!');

		try {
			await use(user);
		} finally {
			await api.deleteAccount(user.email, user.password);
		}
	},
});

export { expect };