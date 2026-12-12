import { test, expect } from '@playwright/test';
import { createRandomUser } from '../../test-data/userFactory';
import { LoginSignupPage } from '../../pages/LoginSignupPage';
import { SignupPage } from '../../pages/SignupPage';

test.describe('User Registration', () => {
  test('E2E-01: should register a new user successfully via UI', async ({ page }) => {
    const user = createRandomUser();
    const loginSignupPage = new LoginSignupPage(page);
    const signupPage = new SignupPage(page);

    await loginSignupPage.goto();
    await expect(loginSignupPage.signupHeading).toBeVisible();
    await loginSignupPage.startSignup(user.name, user.email);

    await expect(signupPage.signupHeading).toBeVisible();
    await signupPage.fillRegistrationForm(user);
    await signupPage.submitRegistration();

    await expect(signupPage.headingSuccess).toBeVisible();
    await signupPage.continueButton.click();
  });
});