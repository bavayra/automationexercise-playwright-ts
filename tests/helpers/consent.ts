import { type Page } from '@playwright/test';

const AD_DOMAINS = [
	'doubleclick.net',
	'googlesyndication.com',
	'googleadservices.com',
	'adservice.google.',
	'fundingchoicesmessages.google.com',
	'2mdn.net',
	'adtrafficquality.google',
];

const AD_HIDE_CSS = `
	ins.adsbygoogle,
	iframe[id*="aswift"],
	iframe[id*="google_ads"],
	[id^="google_ads_iframe"] {
		display: none !important;
		pointer-events: none !important;
	}

	div[id*="google_ads_iframe"],
	div[id^="div-gpt-ad"],
	[class*="adsbygoogle-noablate"],
	iframe[src*="googlesyndication"],
	iframe[src*="doubleclick"] {
		display: none !important;
		pointer-events: none !important;
	}
`;

export async function blockAds(page: Page): Promise<void> {
	await page.route('**/*', (route) => {
		const url = route.request().url().toLowerCase();
		if (AD_DOMAINS.some((domain) => url.includes(domain))) {
			return route.abort();
		}
		return route.continue();
	});

	await page.addStyleTag({ content: AD_HIDE_CSS });
}

export async function dismissConsentBanner(page: Page): Promise<void> {
	const consentRoot = page.locator('.fc-consent-root');
	const consentButton = consentRoot
		.locator('.fc-cta-consent')
		.or(consentRoot.getByRole('button', { name: /consent|agree|accept/i }));

	try {
		await consentButton.first().click({ timeout: 3000 });
		await consentRoot.waitFor({ state: 'hidden', timeout: 3000 });
	} catch {
	}
}