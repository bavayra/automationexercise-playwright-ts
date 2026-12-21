import { Page, Locator, Download } from '@playwright/test';
import { PaymentPayload } from '../test-data/payment';

export class PaymentPage {
	readonly page: Page;

	readonly nameOnCardInput: Locator;
	readonly cardNumberInput: Locator;
	readonly cvcInput: Locator;
	readonly expiryMonthInput: Locator;
	readonly expiryYearInput: Locator;
	readonly payAndConfirmButton: Locator;

	readonly orderPlacedHeading: Locator;
	readonly confirmationMessage: Locator;
	readonly downloadInvoiceButton: Locator;
	readonly continueButton: Locator;

	constructor(page: Page) {
		this.page = page;

		this.nameOnCardInput = page.locator('[data-qa="name-on-card"]');
		this.cardNumberInput = page.locator('[data-qa="card-number"]');
		this.cvcInput = page.locator('[data-qa="cvc"]');
		this.expiryMonthInput = page.locator('[data-qa="expiry-month"]');
		this.expiryYearInput = page.locator('[data-qa="expiry-year"]');
		this.payAndConfirmButton = page.locator('[data-qa="pay-button"]');

		this.orderPlacedHeading = page.locator('[data-qa="order-placed"]');
		this.confirmationMessage = page.getByText(/order has been confirmed/i);
		this.downloadInvoiceButton = page.locator('a.btn-default.check_out')
		this.continueButton = page.locator('[data-qa="continue-button"]');
	}

	async fillPaymentDetails(payment: PaymentPayload): Promise<void> {
		await this.nameOnCardInput.fill(payment.cardholderName);
		await this.cardNumberInput.fill(payment.cardNumber);
		await this.cvcInput.fill(payment.cvc);
		await this.expiryMonthInput.fill(payment.expiryMonth);
		await this.expiryYearInput.fill(payment.expiryYear);
	}

	async confirmOrder() {
		await this.payAndConfirmButton.click();
	}

	async payOrder(payment: PaymentPayload): Promise<void> {
		await this.fillPaymentDetails(payment);
		await this.confirmOrder();
	}

	async downloadInvoice(): Promise<Download> {
		const [download] = await Promise.all([
			this.page.waitForEvent('download'),
			this.downloadInvoiceButton.click(),
		]);
		return download;
	}

	async continueOrder() {
		await this.continueButton.click();
	}
}