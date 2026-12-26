import { Page, Locator, expect } from '@playwright/test';

export class ProductsPage {
	readonly page: Page;

	readonly navProductsLink: Locator;
	readonly navCartLink: Locator;
	readonly cartModal: Locator;
	readonly viewCartLink: Locator;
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
	readonly productsLeftSidebar: Locator;
	readonly womenCategory: Locator;
	readonly womenSubCategories: Locator;
	readonly subCategoryHeading: Locator;

	constructor(page: Page) {
		this.page = page;

		this.navProductsLink = page.getByRole('link', { name: /products/i });
		this.navCartLink = page.locator('header').getByRole('link', { name: /cart/i });
		this.cartModal = page.locator('#cartModal');
		this.viewCartLink = this.cartModal.locator('a[href="/view_cart"]');
		this.cartAddedMessage = this.cartModal.getByText('Added!', { exact: true });
		this.productSearchInput = page.locator('#search_product');
		this.productSearchButton = page.locator('#submit_search');
		this.allProductsHeading = page.getByRole('heading', { name: 'ALL PRODUCTS' });
		this.searchedProductsHeading = page.getByRole('heading', { name: 'SEARCHED PRODUCTS' });
		this.productCards = page.locator('.product-image-wrapper');
		this.productName = this.productCards.locator('.productinfo p');
		this.addProductToCartButton = this.productCards.locator('.productinfo .add-to-cart');
		this.viewProductButton = page.getByText('View Product');
		this.continueShoppingButton = this.cartModal.getByRole('button', { name: 'Continue Shopping' });
		this.viewCartButton = this.cartModal.getByRole('link', { name: /view cart/i });
		this.productsLeftSidebar = page.locator('.left-sidebar');
		this.womenCategory = page.locator('#accordian a[href="#Women"]');
		this.womenSubCategories = page.locator('#Women');
		this.subCategoryHeading = page.locator('.features_items > h2.title');
	}

	async goto(): Promise<void> {
		await this.page.goto('/products');
	}

	async searchProduct(query: string): Promise<void> {
		await this.productSearchInput.fill(query);
		await this.productSearchButton.click();
	}

	async getProductsName(): Promise<string[]> {
		const names = await this.productName.allInnerTexts();
		return names.map((name) => name.trim());
	}

	async addProductToCart(productName: string): Promise<void> {
		const card = this.productCards.filter({ hasText: productName }).first();
		await card.scrollIntoViewIfNeeded();
		await card.locator('.productinfo .add-to-cart').click();
		await this.cartModal.waitFor({ state: 'visible' });
	}

	async continueShopping(): Promise<void> {
		await this.continueShoppingButton.click();
		await this.cartModal.waitFor({ state: 'hidden' });
	}

	async goToCart(): Promise<void> {
		const isModalVisible = await this.cartModal.isVisible();
		const targetLink = isModalVisible
			? this.cartModal.getByRole('link', { name: 'View Cart' })
			: this.navCartLink;

		await Promise.all([
			this.page.waitForURL(/\/view_cart/, { timeout: 15000 }),
			targetLink.click(),
		]);
	}

	async goToWomenCategory() {
		await this.womenCategory.click();
	}

	womenSubCategory(name: string): Locator {
		return this.womenSubCategories.getByRole('link', { name: new RegExp(name, 'i') });
	};

	async selectWomenSubCategory(name: string): Promise<void> {
		const link = this.womenSubCategories.getByRole('link', { name: new RegExp(name, 'i') });
		await link.waitFor({ state: 'visible' });
		await link.click();
	}

	async expectedSubCategoryHeading(category: string, name: string): Promise<void> {
		await expect(this.subCategoryHeading).toHaveText(
			new RegExp(`${category}\\s*-\\s*${name}\\s+Products`, 'i')
		);
	}
}