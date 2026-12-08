import { APIRequestContext } from '@playwright/test';

export interface Product {
  id: number;
  name: string;
  price: string;
  brand: string;
  category: {
    usertype: { usertype: string };
    category: string;
  };
}

export interface ProductsResponse {
  responseCode: number;
  products?: Product[];
  message?: string;
}

export class ProductsApiClient {
  constructor(private readonly request: APIRequestContext) {}

  async getAllProducts(): Promise<ProductsResponse> {
    const response = await this.request.get('/api/productsList');
    return response.json();
  }

  async searchProduct(searchTerm?: string): Promise<ProductsResponse> {
    const response = await this.request.post('/api/searchProduct', {
      form: searchTerm !== undefined ? { search_product: searchTerm } : {},
    });
    return response.json();
  }

  async updateBrandsList(): Promise<{ responseCode: number; message: string }> {
    const response = await this.request.put('/api/brandsList');
    return response.json();
  }
}