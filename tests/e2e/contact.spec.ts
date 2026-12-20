import { test, expect } from '@playwright/test';
import { ContactUsPage } from '../../pages/ContactUsPage';
import { dismissConsentBanner } from '../helpers/consent';
import path from 'path';

test.describe('Contact Us Form Actions', () => {
	let contactPage: ContactUsPage;

	test.beforeEach(async ({ page }) => {
		contactPage = new ContactUsPage(page);
		await contactPage.goto();
		await dismissConsentBanner(page);
		await expect(contactPage.contactUsHeading).toBeVisible();
	});

	test('E2E-13: successful Contact Us form submission with file attached', async ({ page }) => {
		const contactUsName = 'Test User';
		const contactUsEmail = 'test@example.com';
		const contactUsSubject = 'Test Subject';
		const contactUsMessage = 'This is a test message';
		const filePath = path.resolve(__dirname, '../../test-data/contactFormText.txt');

		page.once('dialog', async (dialog) => {
			await dialog.accept();
		});

		await contactPage.submitContactForm(
			contactUsName,
			contactUsEmail,
			contactUsSubject,
			contactUsMessage,
			filePath,
		);

		await expect(contactPage.contactUsSuccessMessage).toBeVisible();
		await contactPage.goHome();
		await expect(page).toHaveURL('/');
	});
});