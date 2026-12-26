import { test, expect } from '@playwright/test';
import { CartPage } from '../../pages/CartPage';
import { ProductsPage } from '../../pages/ProductsPage';
import { blockAds, dismissConsentBanner } from '../helpers/consent';

test.describe('Cart Page Actions', () => {
	let cartPage: CartPage;
	let productsPage: ProductsPage;

	test.beforeEach(async ({ page }) => {
		cartPage = new CartPage(page);
		productsPage = new ProductsPage(page);
		await blockAds(page);
	});

	test('E2E-04: should display empty cart message when no products are added', async ({ page }) => {
		await cartPage.goto();
		await dismissConsentBanner(page);

		const emptyCart = await cartPage.getItemsCount();
		expect(emptyCart).toBe(0);

		await expect(cartPage.emptyCartMessage).toBeVisible();
	});

	test('E2E-05: should display correct price, quantity and total for added product', async ({ page }) => {
		const productName = 'Blue Top';
		const expectedPrice = 'Rs. 500';

		await productsPage.goto();
		await dismissConsentBanner(page);
		await productsPage.addProductToCart(productName);
		await productsPage.goToCart();

		const itemsCount = await cartPage.getItemsCount();
		expect(itemsCount).toBe(1);

		const productNames = await cartPage.getProductNames();
		expect(productNames).toContain(productName);

		const details = await cartPage.getProductDetails(productName);
		expect(details.price).toBe(expectedPrice);
		expect(details.quantity).toBe('1');
		expect(details.totalPrice).toBe(expectedPrice);
	});

	test('E2E-06: should display multiple added products independently', async ({ page }) => {
		const firstProductName = 'Blue Top';
		const firstExpectedPrice = 'Rs. 500';
		const secondProductName = 'Sleeveless Dress';
		const secondExpectedPrice = 'Rs. 1000';

		await productsPage.goto();
		await dismissConsentBanner(page);
		await productsPage.addProductToCart(firstProductName);
		await productsPage.continueShopping();

		await expect(page).toHaveURL(/\/products/);
		await productsPage.addProductToCart(secondProductName);
		await productsPage.goToCart();

		const itemsCount = await cartPage.getItemsCount();
		expect(itemsCount).toBe(2);

		const productNames = await cartPage.getProductNames();
		expect(productNames).toContain(firstProductName);
		expect(productNames).toContain(secondProductName);

		const firstDetails = await cartPage.getProductDetails(firstProductName);
		expect(firstDetails.price).toBe(firstExpectedPrice);
		expect(firstDetails.quantity).toBe('1');
		expect(firstDetails.totalPrice).toBe(firstExpectedPrice);

		const secondDetails = await cartPage.getProductDetails(secondProductName);
		expect(secondDetails.price).toBe(secondExpectedPrice);
		expect(secondDetails.quantity).toBe('1');
		expect(secondDetails.totalPrice).toBe(secondExpectedPrice);
	});

	test('E2E-07: should remove specific product from cart and keep remaining item', async ({ page }) => {
		const firstProductName = 'Blue Top';
		const secondProductName = 'Sleeveless Dress';
		const secondExpectedPrice = 'Rs. 1000';

		await productsPage.goto();
		await dismissConsentBanner(page);
		await productsPage.addProductToCart(firstProductName);
		await productsPage.continueShopping();
		await productsPage.addProductToCart(secondProductName);
		await productsPage.goToCart();

		await expect(page).toHaveURL(/\/view_cart/);
		expect(await cartPage.getItemsCount()).toBe(2);

		await cartPage.removeProduct(firstProductName);
		await expect(cartPage.getProductRow(firstProductName)).toHaveCount(0);
		expect(await cartPage.getItemsCount()).toBe(1);

		const productNames = await cartPage.getProductNames();
		expect(productNames).not.toContain(firstProductName);
		expect(productNames).toContain(secondProductName);

		const secondDetails = await cartPage.getProductDetails(secondProductName);
		expect(secondDetails.price).toBe(secondExpectedPrice);
		expect(secondDetails.quantity).toBe('1');
		expect(secondDetails.totalPrice).toBe(secondExpectedPrice);
	});

	test('E2E-08: should show empty cart message after removing the last product', async ({ page }) => {
		const productInCart = 'Blue Top';
		
		await productsPage.goto();
		await dismissConsentBanner(page);
		await productsPage.addProductToCart(productInCart);
		await productsPage.goToCart();

		await expect(page).toHaveURL(/\/view_cart/);
		expect(await cartPage.getItemsCount()).toBe(1);

		const productNames = await cartPage.getProductNames();
		expect(productNames).toContain(productInCart);

		await cartPage.removeProduct(productInCart);
		await expect(cartPage.getProductRow(productInCart)).toHaveCount(0);
		await expect(cartPage.emptyCartMessage).toBeVisible();
	});
});