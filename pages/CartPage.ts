import { Page, Locator } from '@playwright/test';

export class CartPage {
	readonly page: Page;

	readonly cartDisplay: Locator;
	readonly cartRows: Locator;
	readonly productsInCart: Locator;
	readonly productName: Locator;
	readonly productPrice: Locator;
	readonly productQuantity: Locator;
	readonly totalPrice: Locator;
	readonly deleteProductButton: Locator;
	readonly emptyCartMessage: Locator;
	readonly proceedButton: Locator;

	constructor(page: Page) {
		this.page = page;

		this.cartDisplay = page.locator('#cart_info_table');
		this.cartRows = page.locator('#cart_info_table tbody tr');
		this.productsInCart = page.locator('#cart_info_table tbody tr');
		this.productName = this.productsInCart.locator('.cart_description h4 a');
		this.productPrice = this.productsInCart.locator('.cart_price');
		this.productQuantity = this.productsInCart.locator('.cart_quantity');
		this.totalPrice = this.productsInCart.locator('.cart_total_price');
		this.deleteProductButton = this.productsInCart.locator('a.cart_quantity_delete');
		this.emptyCartMessage = page.locator('#empty_cart');
		this.proceedButton = page.locator('a.btn-default.check_out');
	}

	async goto(): Promise<void> {
		await this.page.goto('/view_cart');
	}

	async getItemsCount(): Promise<number> {
		return await this.productsInCart.count();
	}

	async getProductNames(): Promise<string[]> {
		const names = await this.productName.allInnerTexts();
		return names.map((name: string) => name.trim());
	}

	getProductRow(productName: string): Locator {
		return this.productsInCart.filter({
			has: this.page.locator('.cart_description h4 a', { hasText: productName }),
		});
	}

	async getProductDetails(productName: string): Promise<{
		price: string;
		quantity: string;
		totalPrice: string;
	}> {
		const row = this.getProductRow(productName);

		const price = (await row.locator('.cart_price').innerText()).trim();
		const quantity = (await row.locator('.cart_quantity').innerText()).trim();
		const totalPrice = (await row.locator('.cart_total_price').innerText()).trim();

		return { price, quantity, totalPrice };
	}

	async removeProduct(productName: string): Promise<void> {
		const row = this.getProductRow(productName);

		await row.locator('a.cart_quantity_delete').click();
		await row.waitFor({ state: 'detached' });
	}

	async proceedToCheckout() {
		await this.proceedButton.click();
	}
}