import { test, expect } from '@playwright/test';
import { CartPage } from '../../pages/CartPage';
import { ProductsPage } from '../../pages/ProductsPage';

test.describe('Cart Page Actions', () => {
	let cartPage: CartPage;
	let productsPage: ProductsPage;

	test.beforeEach(async ({ page }) => {
		cartPage = new CartPage(page);
		productsPage = new ProductsPage(page);
	});
	test('E2E-04: should display empty cart message when no products are added', async ({ page }) => {
		await cartPage.goto();

		const emptyCart = await cartPage.getItemsCount();
		expect(emptyCart).toBe(0);

		await expect(cartPage.emptyCartMessage).toBeVisible();
	});
	test('E2E-04: should display correct price, quantity and total for added product', async ({ page }) => {
		const productName = 'Blue Top';
		const expectedPrice = 'Rs. 500';

		await productsPage.goto();
		await productsPage.addProductToCart(productName);
		await productsPage.goToCart();

		const itemsCount = await cartPage.getItemsCount();
		expect(itemsCount).toBe(1);

		const productNames = await cartPage.getProductsName();
		expect(productNames).toContain(productName);

		const details = await cartPage.getProductDetails(productName);
		expect(details.price).toBe(expectedPrice);
		expect(details.quantity).toBe('1');
		expect(details.totalPrice).toBe(expectedPrice);
	});
	test('E2E-05: should display multiple added products independently', async ({ page }) => {
		const firstProductName = 'Blue Top';
		const firstExpectedPrice = 'Rs. 500';
		const secondProductName = 'Sleeveless Dress';
		const secondExpectedPrice = 'Rs. 1000';

		await productsPage.goto();
		await productsPage.addProductToCart(firstProductName);
		await productsPage.continueShopping();

		expect(page).toHaveURL(/\/products/);
		await productsPage.addProductToCart(secondProductName);
		await productsPage.goToCart();

		const itemsCount = await cartPage.getItemsCount();
		expect(itemsCount).toBe('2');

		const productNames = await cartPage.getProductsName();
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
});