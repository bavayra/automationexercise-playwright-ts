import { Page, Locator } from '@playwright/test';

export class CheckoutPage {
	readonly page: Page;

	readonly deliveryAddress: Locator;
	readonly billingAddress: Locator;
	readonly itemsList: Locator;
	readonly totalAmount: Locator;
	readonly commentOrderInput: Locator;
	readonly placeOrderButton: Locator;

	constructor(page: Page) {
		this.page = page;

		this.deliveryAddress = page.locator('#address_delivery');
		this.billingAddress = page.locator('#address_invoice');
		this.itemsList = page.locator('#cart_info');
		this.totalAmount = page.locator('.cart_total_price');
		this.commentOrderInput = page.locator('#ordermsg textarea');
		this.placeOrderButton = page.locator('a.btn-default.check_out');
	}

	async fillOrderComment(comment: string) {
		await this.commentOrderInput.fill(comment);
	}

	async placeOrder() {
		await this.placeOrderButton.click();
	}
}