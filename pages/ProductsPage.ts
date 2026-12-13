import { Page, Locator } from '@playwright/test';

export class ProductsPage {
	readonly page: Page;

	readonly navProductsLink: Locator;
	readonly navCartLink: Locator;
	readonly addCartModal: Locator;
	readonly cartAddedMessage: Locator;
	readonly productSearchInput: Locator;
	readonly productSearchButton: Locator;
	readonly allProductsHeading: Locator;
	readonly searchedProductsHeading: Locator;
	readonly productCards: Locator;
	readonly productName: Locator;
	readonly addProductToCartButton: Locator;
	readonly viewProductButton: Locator;
	readonly continueShoppingButton: Locator;
	readonly viewCartButton: Locator;

	constructor(page: Page) {
		this.page = page;

		this.navProductsLink = page.getByText('Products');
		this.navCartLink = page.getByText('Cart');
		this.addCartModal = page.locator('#cartModal');
		this.cartAddedMessage = page.getByText('Added!');
		this.productSearchInput = page.locator('#search_product');
		this.productSearchButton = page.locator('#submit_search');
		this.allProductsHeading = page.getByRole('heading', { name: 'ALL PRODUCTS' });
		this.searchedProductsHeading = page.getByRole('heading', { name: 'SEARCHED PRODUCTS' });
		this.productCards = page.locator('.product-image-wrapper');
		this.productName = this.productCards.locator('.productinfo p');
		this.addProductToCartButton = this.productCards.locator('.productinfo .add-to-cart');
		this.viewProductButton = page.getByText('View Product');
		this.continueShoppingButton = this.addCartModal.getByRole('button', { name: 'Continue Shopping' });
		this.viewCartButton = this.addCartModal.getByText('View Cart');
	}

	async goto(): Promise<void> {
		await this.page.goto('/products');
	}
	async searchProduct(query: string): Promise<void> {
		await this.productSearchInput.fill(query);
		await this.productSearchButton.click();
	}
	async getProductsName(): Promise<string[]> {
		return await this.productName.allInnerTexts();
	}
	async addProductToCart(productName: string): Promise<void> {
		const card = this.productCards.filter({ hasText: productName }).first();
		await card.locator('.productinfo .add-to-cart').click();
	}
	async continueShopping(): Promise<void> {
		await this.continueShoppingButton.click();
	}
	async goToCart(): Promise<void> {
		await this.viewCartButton.click();
	}
}