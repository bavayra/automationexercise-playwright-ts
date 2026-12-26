import { type Page } from '@playwright/test';
import { test, expect } from '../fixtures/index';
import fs from 'node:fs/promises';
import path from 'node:path';
import { LoginSignupPage } from '../../pages/LoginSignupPage';
import { ProductsPage } from '../../pages/ProductsPage';
import { CartPage } from '../../pages/CartPage';
import { CheckoutPage } from '../../pages/CheckoutPage';
import { PaymentPage } from '../../pages/PaymentPage';
import { blockAds, dismissConsentBanner } from '../helpers/consent';
import { type UserPayload } from '../../test-data/userFactory';
import { createTestPaymentData, type PaymentPayload } from '../../test-data/payment';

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

	test('E2E-14: place order: login before checkout', async ({ page, registeredUser }) => {
		const productName = 'Blue Top';

		const pages: CheckoutPages = {
			loginSignupPage: new LoginSignupPage(page),
			productsPage: new ProductsPage(page),
			cartPage: new CartPage(page),
			checkoutPage: new CheckoutPage(page),
			paymentPage: new PaymentPage(page),
		};
		await placeOrderForUser(page, pages, registeredUser, createTestPaymentData(), productName, 'Good');
		await expect(pages.paymentPage.orderPlacedHeading).toBeVisible();
	});

	test('E2E-15: download Invoice after purchase order', async ({ page, registeredUser }, testInfo) => {
		const productName = 'Blue Top';

		const pages: CheckoutPages = {
			loginSignupPage: new LoginSignupPage(page),
			productsPage: new ProductsPage(page),
			cartPage: new CartPage(page),
			checkoutPage: new CheckoutPage(page),
			paymentPage: new PaymentPage(page),
		};

		await placeOrderForUser(page, pages, registeredUser, createTestPaymentData(), productName);

		const download = await pages.paymentPage.downloadInvoice();
		const failure = await download.failure();
		expect(failure).toBeNull();

		const fileName = download.suggestedFilename();
		expect(fileName).toMatch(/invoice/i);

		const targetPath = testInfo.outputPath(path.basename(fileName));
		await download.saveAs(targetPath);

		const content = await fs.readFile(targetPath);
		expect(content.byteLength).toBeGreaterThan(0);
	});
});