import { APIResponse } from '@playwright/test';

export async function parseJsonOrThrow<T>(response: APIResponse, context: string): Promise<T> {
	const rawBody = await response.text();
	const contentType = response.headers()['content-type'] ?? '';

	if (!response.ok()) {
		throw new Error(
			`${context} failed with HTTP ${response.status()} (${contentType}): ${rawBody.slice(0, 300)}`,
		);
	}

	try {
		return JSON.parse(rawBody) as T;
	} catch {
		throw new Error(
			`${context} returned non-JSON body (${contentType}): ${rawBody.slice(0, 300)}`,
		);
	}
}