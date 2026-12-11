import { Page, Locator } from '@playwright/test';
import type { UserPayload } from '../test-data/userFactory';

export class SignupPage {
  readonly page: Page;
  readonly signupHeading: Locator;
  readonly mrsRadioButton: Locator;
  readonly mrRadioButton: Locator;
  readonly passwordInput: Locator;
  readonly dropdownDay: Locator;
  readonly dropdownMonth: Locator;
  readonly dropdownYear: Locator;
  readonly newsletterSub: Locator;
  readonly partners: Locator;

  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly addressInput: Locator;
  readonly stateInput: Locator;
  readonly cityInput: Locator;
  readonly zipCodeInput: Locator;
  readonly mobileInput: Locator;

  readonly companyInput: Locator;
  readonly addressTwoInput: Locator;

  readonly dropdownCountry: Locator;

  readonly createButton: Locator;
  readonly headingSuccess: Locator;
  readonly continueButton: Locator;

  constructor(page: Page) {
    this.page = page;

    this.signupHeading = page.getByRole('heading', { name: 'ENTER ACCOUNT INFORMATION' });
    this.mrsRadioButton = page.locator('#id_gender2');
    this.mrRadioButton = page.locator('#id_gender1');
    this.passwordInput = page.locator('[data-qa="password"]');
    this.dropdownDay = page.locator('[data-qa="days"]');
    this.dropdownMonth = page.locator('[data-qa="months"]');
    this.dropdownYear = page.locator('[data-qa="years"]');
    this.newsletterSub = page.getByLabel('Sign up for our newsletter!');
    this.partners = page.getByLabel('Receive special offers from our partners!');

    this.firstNameInput = page.locator('[data-qa="first_name"]');
    this.lastNameInput = page.locator('[data-qa="last_name"]');
    this.addressInput = page.locator('[data-qa="address"]');
    this.stateInput = page.locator('[data-qa="state"]');
    this.cityInput = page.locator('[data-qa="city"]');
    this.zipCodeInput = page.locator('[data-qa="zipcode"]');
    this.mobileInput = page.locator('[data-qa="mobile_number"]');

    this.companyInput = page.locator('[data-qa="company"]');
    this.addressTwoInput = page.locator('[data-qa="address2"]');

    this.dropdownCountry = page.locator('[data-qa="country"]');

    this.createButton = page.locator('[data-qa="create-account"]');
    this.headingSuccess = page.locator('[data-qa="account-created"]');
    this.continueButton = page.locator('[data-qa="continue-button"]');
  }

  async fillRegistrationForm(user: UserPayload): Promise<void> {
    if (user.title === 'Mr') {
      await this.mrRadioButton.check();
    } else {
      await this.mrsRadioButton.check();
    }

    await this.passwordInput.fill(user.password);
    await this.dropdownDay.selectOption(user.birth_date);
    await this.dropdownMonth.selectOption(user.birth_month);
    await this.dropdownYear.selectOption(user.birth_year);

    if (user.newsletter) await this.newsletterSub.check();
    if (user.special_offers) await this.partners.check();

    await this.firstNameInput.fill(user.firstname);
    await this.lastNameInput.fill(user.lastname);
    if (user.company) await this.companyInput.fill(user.company);
    await this.addressInput.fill(user.address1);
    if (user.address2) await this.addressTwoInput.fill(user.address2);
    await this.dropdownCountry.selectOption(user.country);
    await this.stateInput.fill(user.state);
    await this.cityInput.fill(user.city);
    await this.zipCodeInput.fill(user.zipcode);
    await this.mobileInput.fill(user.mobile_number);
  }

  async submitRegistration(): Promise<void> {
    await this.createButton.click();
  }
}