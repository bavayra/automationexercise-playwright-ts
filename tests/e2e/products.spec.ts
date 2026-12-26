import { test, expect, type Page } from '@playwright/test';
import { ProductsPage } from '../../pages/ProductsPage';
import { dismissConsentBanner } from '../helpers/consent';
import { LoginSignupPage } from '../../pages/LoginSignupPage';
import { CartPage } from '../../pages/CartPage';
import { AuthApiClient, type ApiStatusResponse } from '../../api/AuthApiClient';
import { createRandomUser, type UserPayload } from '../../test-data/userFactory';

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

	test('E2E-16: view category products', async ({ page }) => {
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

	test('E2E-17a: should preserve guest cart items after user login', async ({ page, request }) => {
		const searchQuery = 'Dress';
		const loginSignupPage = new LoginSignupPage(page);
		const cartPage = new CartPage(page);

		const authApi = new AuthApiClient(request);
		const user: UserPayload = createRandomUser();

		try {
			const createRes: ApiStatusResponse = await authApi.createAccount(user);
			expect(createRes.responseCode).toBe(201);
			expect(createRes.message).toBe('User created!');

			await expect(productsPage.allProductsHeading).toBeVisible();
			await productsPage.searchProduct(searchQuery);
			await expect(productsPage.productCards.first()).toBeVisible();

			const productNames = await productsPage.getProductsName();
			expect(productNames.length).toBeGreaterThan(0);
			expect(
				productNames.some((name) =>
					name.toLowerCase().includes(searchQuery.toLowerCase())
				)
			).toBe(true);

			await productsPage.addProductToCart(searchQuery);
			await expect(productsPage.cartModal).toBeVisible();
			await expect(productsPage.cartAddedMessage).toHaveText('Added!');

			await productsPage.goToCart();
			await expect(page).toHaveURL(/\/view_cart/);
			await expect(loginSignupPage.loggedInUser).toBeHidden();
			await expect(cartPage.cartRows.first()).toBeVisible();

			const cartProductNames = await cartPage.getProductNames();
			expect(cartProductNames.length).toBeGreaterThan(0);
			expect(
				cartProductNames.some((name) =>
					name.toLowerCase().includes(searchQuery.toLowerCase())
				)
			).toBe(true);

			await loginSignupPage.goto();
			await dismissConsentBanner(page);
			await expect(loginSignupPage.loginHeading).toBeVisible();

			await loginSignupPage.login(user.email, user.password);
			await expect(loginSignupPage.loggedInUser).toBeVisible();

			await productsPage.goToCart();
			await expect(page).toHaveURL(/\/view_cart/);
			await expect(cartPage.cartRows.first()).toBeVisible();

			const postLoginCartNames = await cartPage.getProductNames();
			expect(
				postLoginCartNames.some((name) =>
					name.toLowerCase().includes(searchQuery.toLowerCase())
				)
			).toBe(true);

			const details = await cartPage.getProductDetails(searchQuery);
			expect(details.price).toBeTruthy();
			expect(Number(details.quantity)).toBeGreaterThan(0);
			expect(details.totalPrice).toBeTruthy();
		} finally {
			await authApi.deleteAccount(user.email, user.password);
		}
	});

	test('E2E-17b: should update cart when searching and adding products after login', async ({ page, request }) => {
		const searchQuery = 'Dress';
		const loginSignupPage = new LoginSignupPage(page);
		const cartPage = new CartPage(page);

		const authApi = new AuthApiClient(request);
		const user: UserPayload = createRandomUser();

		try {
			const createRes: ApiStatusResponse = await authApi.createAccount(user);
			expect(createRes.responseCode).toBe(201);
			expect(createRes.message).toBe('User created!');

			await loginSignupPage.goto();
			await dismissConsentBanner(page);
			await expect(loginSignupPage.loginHeading).toBeVisible();

			await loginSignupPage.login(user.email, user.password);
			await expect(loginSignupPage.loggedInUser).toBeVisible();

			await productsPage.goto();
			await dismissConsentBanner(page);
			await expect(productsPage.allProductsHeading).toBeVisible();

			await productsPage.searchProduct(searchQuery);
			await expect(productsPage.searchedProductsHeading).toBeVisible();
			await expect(productsPage.productCards.first()).toBeVisible();

			const postLoginProductNames = await productsPage.getProductsName();
			expect(postLoginProductNames.length).toBeGreaterThan(0);
			expect(
				postLoginProductNames.some((name) =>
					name.toLowerCase().includes(searchQuery.toLowerCase())
				)
			).toBe(true);

			await productsPage.addProductToCart(searchQuery);
			await expect(productsPage.cartModal).toBeVisible();
			await expect(productsPage.cartAddedMessage).toHaveText('Added!');

			await productsPage.goToCart();
			await expect(page).toHaveURL(/\/view_cart/);
			await expect(cartPage.cartRows.first()).toBeVisible();

			const finalCartProductNames = await cartPage.getProductNames();
			expect(finalCartProductNames.length).toBeGreaterThan(0);
			expect(
				finalCartProductNames.some((name) =>
					name.toLowerCase().includes(searchQuery.toLowerCase())
				)
			).toBe(true);

			const details = await cartPage.getProductDetails(searchQuery);
			expect(details.price).toBeTruthy();
			expect(Number(details.quantity)).toBeGreaterThan(0);
			expect(details.totalPrice).toBeTruthy();
		} finally {
			await authApi.deleteAccount(user.email, user.password);
		}
	});
});
