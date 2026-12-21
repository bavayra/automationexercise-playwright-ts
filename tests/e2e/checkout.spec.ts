import { test, expect } from '@playwright/test';
import { CartPage } from '../../pages/CartPage';
import { CheckoutPage } from '../../pages/CheckoutPage';
import { LoginSignupPage } from '../../pages/LoginSignupPage';
import { PaymentPage } from '../../pages/PaymentPage';
import { ProductsPage } from '../../pages/ProductsPage';
import { dismissConsentBanner } from '../helpers/consent';
import { AuthApiClient } from '../../api/AuthApiClient';
import { UserPayload, createRandomUser } from '../../test-data/userFactory';
import { createTestPaymentData, PaymentPayload } from '../../test-data/payment';

test.describe('Checkout & Place Order', () => {
	let cartPage: CartPage;
	let checkoutPage: CheckoutPage;
	let loginSignupPage: LoginSignupPage;
	let paymentPage: PaymentPage;
	let productsPage: ProductsPage;
	let authApi: AuthApiClient;
	let testUser: UserPayload;
	let paymentData: PaymentPayload;

	test.beforeEach(async ({ page, request }) => {
		cartPage = new CartPage(page);
		checkoutPage = new CheckoutPage(page);
		loginSignupPage = new LoginSignupPage(page);
		paymentPage = new PaymentPage(page);
		productsPage = new ProductsPage(page);

		authApi = new AuthApiClient(request);
		testUser = createRandomUser();
		paymentData = createTestPaymentData();

		const created = await authApi.createAccount(testUser);
		expect(created.responseCode).toBe(201);

		await dismissConsentBanner(page);
	});

	test.afterEach(async () => {
		if (testUser) {
			await authApi.deleteAccount(testUser.email, testUser.password);
		}
	});

	test('E2E-14: place order: login before checkout', async () => {
		const productName = 'Blue Top';

		await loginSignupPage.goto();
		await loginSignupPage.login(testUser.email, testUser.password);
		await expect(loginSignupPage.loggedInUser).toBeVisible();

		await productsPage.goto();
		await productsPage.addProductToCart(productName);
		await productsPage.continueShopping();
		await productsPage.goToCart();

		const itemsCount = await cartPage.getItemsCount();
		expect(itemsCount).toBe(1);

		await cartPage.proceedToCheckout();

		const deliveryAddress = checkoutPage.deliveryAddress;
		const billingAddress = checkoutPage.billingAddress;
		await expect(deliveryAddress).toContainText(testUser.firstname);
		await expect(deliveryAddress).toContainText(testUser.address1);
		await expect(deliveryAddress).toContainText(testUser.city);
		await expect(deliveryAddress).toContainText(testUser.zipcode);
		await expect(deliveryAddress).toContainText(testUser.country);

		await expect(billingAddress).toContainText(testUser.firstname);
		await expect(billingAddress).toContainText(testUser.address1);
		await expect(billingAddress).toContainText(testUser.city);
		await expect(billingAddress).toContainText(testUser.zipcode);
		await expect(billingAddress).toContainText(testUser.country);

		await expect(checkoutPage.itemsList).toContainText(productName);
		await expect(checkoutPage.totalAmount).toBeVisible();

		const comment = 'Good';
		await checkoutPage.fillOrderComment(comment);
		await checkoutPage.placeOrder();

		await paymentPage.fillPaymentDetails(paymentData);
		await paymentPage.confirmOrder();

		await expect(paymentPage.orderPlacedHeading).toBeVisible();
		await expect(paymentPage.confirmationMessage).toBeVisible();
	});
});