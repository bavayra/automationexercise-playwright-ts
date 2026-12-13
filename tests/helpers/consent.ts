import { Page } from '@playwright/test';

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