import { test, expect, type Page } from '@playwright/test';
import fs from 'node:fs/promises';
import path from 'node:path';
import { LoginSignupPage } from '../../pages/LoginSignupPage';
import { ProductsPage } from '../../pages/ProductsPage';
import { CartPage } from '../../pages/CartPage';
import { CheckoutPage } from '../../pages/CheckoutPage';
import { PaymentPage } from '../../pages/PaymentPage';
import { blockAds, dismissConsentBanner } from '../helpers/consent';
import { createRandomUser, type UserPayload } from '../../test-data/userFactory';
import { createTestPaymentData, type PaymentPayload } from '../../test-data/payment';
import { AuthApiClient } from '../../api/AuthApiClient';

interface CheckoutPages {
	loginSignupPage: LoginSignupPage;
	productsPage: ProductsPage;
	cartPage: CartPage;
	checkoutPage: CheckoutPage;
	paymentPage: PaymentPage;
}

async function placeOrderForUser(
	page: Page,
	pages: CheckoutPages,
	user: UserPayload,
	payment: PaymentPayload,
	productName: string,
	comment?: string,
): Promise<void> {
	const { loginSignupPage, productsPage, cartPage, checkoutPage, paymentPage } = pages;

	await loginSignupPage.goto();
	await dismissConsentBanner(page);
	await loginSignupPage.login(user.email, user.password);
	await expect(loginSignupPage.loggedInUser).toBeVisible();

	await productsPage.goto();
	await productsPage.addProductToCart(productName);
	await productsPage.continueShopping();
	await productsPage.goToCart();

	const itemsCount = await cartPage.getItemsCount();
	expect(itemsCount).toBeGreaterThan(0);
	await cartPage.proceedToCheckout();

	if (comment) {
		await checkoutPage.fillOrderComment(comment);
	}
	await checkoutPage.placeOrder();

	await blockAds(page);
	await paymentPage.payOrder(payment);
	await expect(paymentPage.orderPlacedHeading).toBeVisible();
	await expect(paymentPage.confirmationMessage).toBeVisible();
}

test.describe('Checkout & Invoice', () => {
	test.beforeEach(async ({ page }) => {
		await blockAds(page);
	});

	test('E2E-14: place order: login before checkout', async ({ page, request }) => {
		const authApi = new AuthApiClient(request);
		const user = createRandomUser();
		const productName = 'Blue Top';

		const pages: CheckoutPages = {
			loginSignupPage: new LoginSignupPage(page),
			productsPage: new ProductsPage(page),
			cartPage: new CartPage(page),
			checkoutPage: new CheckoutPage(page),
			paymentPage: new PaymentPage(page),
		};

		const createRes = await authApi.createAccount(user);
		expect(createRes.responseCode).toBe(201);

		try {
			await placeOrderForUser(page, pages, user, createTestPaymentData(), productName, 'Good');
			await expect(pages.paymentPage.orderPlacedHeading).toBeVisible();
		} finally {
			await authApi.deleteAccount(user.email, user.password);
		}
	});

	test('E2E-15: download Invoice after purchase order', async ({ page, request }, testInfo) => {
		const authApi = new AuthApiClient(request);
		const user = createRandomUser();
		const productName = 'Blue Top';

		const pages: CheckoutPages = {
			loginSignupPage: new LoginSignupPage(page),
			productsPage: new ProductsPage(page),
			cartPage: new CartPage(page),
			checkoutPage: new CheckoutPage(page),
			paymentPage: new PaymentPage(page),
		};

		const createRes = await authApi.createAccount(user);
		expect(createRes.responseCode).toBe(201);

		try {
			await placeOrderForUser(page, pages, user, createTestPaymentData(), productName);

			const download = await pages.paymentPage.downloadInvoice();
			const failure = await download.failure();
			expect(failure).toBeNull();

			const fileName = download.suggestedFilename();
			expect(fileName).toMatch(/invoice/i);

			const targetPath = testInfo.outputPath(path.basename(fileName));
			await download.saveAs(targetPath);

			const content = await fs.readFile(targetPath);
			expect(content.byteLength).toBeGreaterThan(0);
		} finally {
			await authApi.deleteAccount(user.email, user.password);
		}
	});
});