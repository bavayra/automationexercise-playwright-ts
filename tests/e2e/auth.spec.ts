import { test, expect } from '@playwright/test';
import { createRandomUser, type UserPayload } from '../../test-data/userFactory';
import { LoginSignupPage } from '../../pages/LoginSignupPage';
import { SignupPage } from '../../pages/SignupPage';
import { dismissConsentBanner } from '../helpers/consent';


test.describe('User Registration', () => {
  let loginSignupPage: LoginSignupPage;

  test.beforeEach(async ({ page }) => {
    loginSignupPage = new LoginSignupPage(page);
    await loginSignupPage.goto();
    await dismissConsentBanner(page);
    await expect(loginSignupPage.signupHeading).toBeVisible();
  });

  test('E2E-01: should register a new user successfully via UI', async ({ page }) => {
    const user: UserPayload = createRandomUser();
    const signupPage = new SignupPage(page);

    await loginSignupPage.startSignup(user.name, user.email);

    await expect(signupPage.signupHeading).toBeVisible();
    await signupPage.fillRegistrationForm(user);
    await signupPage.submitRegistration();

    await expect(signupPage.headingSuccess).toBeVisible();
    await signupPage.continueButton.click();
  });
});