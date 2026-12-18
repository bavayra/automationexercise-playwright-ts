import { Page, Locator } from '@playwright/test'

export class LoginSignupPage {
	readonly page: Page;
	readonly signupHeading: Locator;
	readonly signupNameInput: Locator;
	readonly signupEmailInput: Locator;
	readonly signupButton: Locator;
	readonly signupErrorMessage: Locator;

	readonly loginHeading: Locator;
	readonly loginEmailInput: Locator;
	readonly loginPasswordInput: Locator;
	readonly loginButton: Locator;
	readonly loginErrorMessage: Locator;

	readonly loggedInUser: Locator;
	readonly deleteAccountButton: Locator;
	readonly accountDeletedHeading: Locator;
	readonly logoutButton: Locator;

	constructor(page: Page) {
		this.page = page;

		this.signupHeading = page.getByRole('heading', { name: 'New User Signup!' });
		this.signupNameInput = page.locator('[data-qa="signup-name"]');
		this.signupEmailInput = page.locator('[data-qa="signup-email"]');
		this.signupButton = page.locator('[data-qa="signup-button"]');
		this.signupErrorMessage = page.getByText('Email Address already exist!');

		this.loginHeading = page.getByRole('heading', { name: 'Login to your account' });
		this.loginEmailInput = page.locator('[data-qa="login-email"]');
		this.loginPasswordInput = page.locator('[data-qa="login-password"]');
		this.loginButton = page.locator('[data-qa="login-button"]');
		this.loginErrorMessage = page.getByText('Your email or password is incorrect!');

		this.loggedInUser = page.getByText( 'Logged in as');
		this.deleteAccountButton = page.getByRole('link', { name: 'Delete Account' });
		this.accountDeletedHeading = page.getByRole( 'heading', { name: 'ACCOUNT DELETED!' });
		this.logoutButton = page.getByRole('link', { name: 'Logout' });
	}

	async goto(): Promise<void> {
		await this.page.goto('/login');
	}

	async startSignup(name: string, email: string): Promise<void> {
		await this.signupNameInput.fill(name);
		await this.signupEmailInput.fill(email);
		await this.signupButton.click();
	}

	async login(email: string, password: string): Promise<void> {
		await this.loginEmailInput.fill(email);
		await this.loginPasswordInput.fill(password);
		await this.loginButton.click();
	}
	
	async deleteAccount(): Promise<void> {
		await this.deleteAccountButton.click();
	}

	async logout(): Promise<void> {
		await this.logoutButton.click();
	}
}