import { test, expect, type Page } from '@playwright/test';
import { ProductsPage } from '../../pages/ProductsPage';
import { dismissConsentBanner } from '../helpers/consent';

test.describe('Products Search & Add To Cart', () => {
	let productsPage: ProductsPage;

	test.beforeEach(async ({ page }) => {
		productsPage = new ProductsPage(page);
		await productsPage.goto();
		await dismissConsentBanner(page);
	});

	test('E2E-02a: should search products by keyword and display matching results', async () => {
		const searchQuery = 'Dress';

		await expect(productsPage.allProductsHeading).toBeVisible();
		await productsPage.searchProduct(searchQuery);

		const productNames: string[] = await productsPage.getProductsName();
		expect(productNames.length).toBeGreaterThan(0);

		const hasMatchingProduct = productNames.some((name) =>
			name.toLowerCase().includes(searchQuery.toLowerCase())
		);
		expect(hasMatchingProduct).toBe(true);
	});

	test('E2E-02b: should display empty search results for non-existent product', async () => {
		const searchWrongQuery = 'Horse';

		await productsPage.searchProduct(searchWrongQuery);
		await expect(productsPage.searchedProductsHeading).toBeVisible();

		const productNames: string[] = await productsPage.getProductsName();
		expect(productNames.length).toBe(0);
	});

	test('E2E-03: searched product should be added to cart', async ({ page }) => {
		const searchQuery = 'Dress';

		await productsPage.searchProduct(searchQuery);
		await productsPage.addProductToCart(searchQuery);

		await expect(productsPage.cartModal).toBeVisible();
		await expect(productsPage.cartAddedMessage).toHaveText('Added!');

		await productsPage.goToCart();
		await expect(page).toHaveURL(/view_cart/);
	});

	test('TC-18: view category products', async ({ page }) => {
		const subCategory = 'Dress';

		await expect(productsPage.womenCategory).toBeVisible();
		await productsPage.goToWomenCategory();
		await productsPage.selectWomenSubCategory(subCategory);
		await expect(page).toHaveURL(/\/category_products\/\d+$/);

		await productsPage.expectedSubCategoryHeading('Women', subCategory);

		await expect(productsPage.productCards.first()).toBeVisible();
		const productNames: string[] = await productsPage.getProductsName();
		expect(productNames.length).toBeGreaterThan(0);
	});
});