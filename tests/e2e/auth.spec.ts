import { test, expect } from '@playwright/test';
import { createRandomUser, type UserPayload } from '../../test-data/userFactory';
import { LoginSignupPage } from '../../pages/LoginSignupPage';
import { SignupPage } from '../../pages/SignupPage';
import { dismissConsentBanner } from '../helpers/consent';
import { AuthApiClient } from '../../api/AuthApiClient';

test.describe('User Registration', () => {
	let loginSignupPage: LoginSignupPage;

	test.beforeEach(async ({ page }) => {
		loginSignupPage = new LoginSignupPage(page);
		await loginSignupPage.goto();
		await dismissConsentBanner(page);
		await expect(loginSignupPage.signupHeading).toBeVisible();
	});

	test('E2E-01: should register a new user successfully via UI', async ({ page }) => {
		const user: UserPayload = createRandomUser();
		const signupPage = new SignupPage(page);

		await loginSignupPage.startSignup(user.name, user.email);

		await expect(signupPage.signupHeading).toBeVisible();
		await signupPage.fillRegistrationForm(user);
		await signupPage.submitRegistration();

		await expect(signupPage.headingSuccess).toBeVisible();
		await signupPage.continueButton.click();
	});
});

test.describe('User Login', () => {
	let loginSignupPage: LoginSignupPage;

	test.beforeEach(async ({ page }) => {
		loginSignupPage = new LoginSignupPage(page);
		await loginSignupPage.goto();
		await dismissConsentBanner(page);
		await expect(loginSignupPage.loginHeading).toBeVisible();
	});

	test('E2E-09: login User with correct email and password', async ({ request }) => {
		const authApi = new AuthApiClient(request);
		const user = createRandomUser();
		const createRes = await authApi.createAccount(user);
		expect(createRes.responseCode).toBe(201);
		expect(createRes.message).toBe('User created!');

		try {
			await loginSignupPage.login(user.email, user.password);
			await expect(loginSignupPage.loggedInUser).toBeVisible();

			await loginSignupPage.deleteAccount();
			await expect(loginSignupPage.accountDeletedHeading).toBeVisible();
		} finally {
			await authApi.deleteAccount(user.email, user.password);
		}
	});

	test('E2E-10: login User with incorrect email and password', async () => {
		const user = createRandomUser();
		const wrongPassword = 'nahnoaccess';

		await loginSignupPage.login(user.email, wrongPassword);
		await expect(loginSignupPage.loginErrorMessage).toBeVisible();
		await expect(loginSignupPage.loggedInUser).toBeHidden();
	});

	test('E2E-11: successful user logout', async ({ request }) => {
		const authApi = new AuthApiClient(request);
		const user = createRandomUser();
		const createRes = await authApi.createAccount(user);

		expect(createRes.responseCode).toBe(201);
		expect(createRes.message).toBe('User created!');

		try {
			await loginSignupPage.login(user.email, user.password);
			await expect(loginSignupPage.loggedInUser).toBeVisible();

			await loginSignupPage.logout();
			await expect(loginSignupPage.loginHeading).toBeVisible();
			await expect(loginSignupPage.loggedInUser).toBeHidden();
		} finally {
			await authApi.deleteAccount(user.email, user.password);
		}
	});

	test('E2E-12: register user with existing email', async ({ request }) => {
		const authApi = new AuthApiClient(request);
		const user = createRandomUser();
		const createRes = await authApi.createAccount(user);

		expect(createRes.responseCode).toBe(201);
		expect(createRes.message).toBe('User created!');

		try {
			await loginSignupPage.startSignup(user.name, user.email);
			await expect(loginSignupPage.signupErrorMessage).toBeVisible();
		} finally {
			await authApi.deleteAccount(user.email, user.password);
		}
	});
});