import { test, expect } from '@playwright/test';
import { ProductsApiClient } from '../../api/ProductsApiClient';

test.describe('Products & Brands REST API', () => {
	let productsApi: ProductsApiClient;

	test.beforeEach(({ request }) => {
		productsApi = new ProductsApiClient(request);
	});

	test('API-01: GET /api/productsList returns non-empty product list with valid schema', async () => {
		const body = await productsApi.getAllProducts();

		expect(body.responseCode).toBe(200);
		expect(body.products).toBeDefined();
		expect(body.products!.length).toBeGreaterThan(0);

		const firstProduct = body.products![0];
		expect(firstProduct).toMatchObject({
			id: expect.any(Number),
			name: expect.any(String),
			price: expect.any(String),
			brand: expect.any(String),
			category: {
				usertype: { usertype: expect.any(String) },
				category: expect.any(String),
			},
		});
	});

	test('API-02a: POST /api/searchProduct returns matching products for valid query', async () => {
		const validSearch = await productsApi.searchProduct('top');
		expect(validSearch.responseCode).toBe(200);
		expect(validSearch.products!.length).toBeGreaterThan(0);
	});

	test('API-02b: POST /api/searchProduct returns 400 when search_product is missing', async () => {
		const missingParamSearch = await productsApi.searchProduct();
		expect(missingParamSearch.responseCode).toBe(400);
		expect(missingParamSearch.message).toContain('search_product parameter is missing');
	});

	test('API-04: PUT /api/brandsList returns 405 Method Not Allowed', async () => {
		const body = await productsApi.updateBrandsList();

		expect(body.responseCode).toBe(405);
		expect(body.message).toContain('This request method is not supported');
	});
});