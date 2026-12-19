import { Page, Locator } from '@playwright/test';

export class ContactUsPage {
	readonly page: Page;

	readonly contactUsHeading: Locator;
	readonly contactUsName: Locator;
	readonly contactUsEmail: Locator;
	readonly contactUsSubject: Locator;
	readonly contactUsMessage: Locator;
	readonly contactUsAddFile: Locator;
	readonly contactUsSubmitButton: Locator;
	readonly contactUsSuccessMessage: Locator;
	readonly contactUsHomeButton: Locator;

	constructor(page: Page) {
		this.page = page;

		this.contactUsHeading = page.getByRole('heading', { name: 'GET IN TOUCH' });
		this.contactUsName = page.locator('[data-qa="name"]');
		this.contactUsEmail = page.locator('[data-qa="email"]');
		this.contactUsSubject = page.locator('[data-qa="subject"]');
		this.contactUsMessage = page.locator('[data-qa="message"]');
		this.contactUsAddFile = page.locator('input[type="file"]');
		this.contactUsSubmitButton = page.locator('[data-qa="submit-button"]');
		this.contactUsSuccessMessage = page.getByText('Success! Your details have been submitted successfully.');
		this.contactUsHomeButton = page.getByRole('link', { name: 'Home' });
	}

	async goto(): Promise<void> {
		await this.page.goto('/contact_us');
	}

	async submitContactForm(name: string, email: string, subject: string, message: string, filePath?: string) {
		await this.contactUsName.fill(name);
		await this.contactUsEmail.fill(email);
		await this.contactUsSubject.fill(subject);
		await this.contactUsMessage.fill(message);
		if (filePath) {
			await this.contactUsAddFile.setInputFiles(filePath);
		}
		await this.contactUsSubmitButton.click();
	}

	async goHome() {
		await this.contactUsHomeButton.click();
	}
}