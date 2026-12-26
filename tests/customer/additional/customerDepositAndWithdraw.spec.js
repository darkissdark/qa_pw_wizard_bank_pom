import { test } from '@playwright/test';
import { faker } from '@faker-js/faker';
import { BankHomePage } from '../../../src/pages/BankHomePage';
import { CustomerLoginPage } from '../../../src/pages/customer/CustomerLoginPage';
import { CustomerAccountPage } from '../../../src/pages/customer/CustomerAccountPage';
import { AddCustomerPage } from '../../../src/pages/manager/AddCustomerPage';

test('Assert balance changes after deposit and withdraw', async ({ page }) => {
  const customerLoginPage = new CustomerLoginPage(page);
  const accountPage = new CustomerAccountPage(page);
  const deposit = faker.number.int({ min: 100, max: 1000 });
  const withdraw = faker.number.int({ min: 1, max: 99 });

  await customerLoginPage.open();
  await customerLoginPage.selectCustomer('Harry Potter');
  await customerLoginPage.clickLoginButton();
  await accountPage.assertWelcomeMessageContainsText('Harry Potter');
  await accountPage.assertAccountLineContainsText('Balance : 0');

  await accountPage.clickDepositButton();
  await accountPage.fillAmountInputField(deposit.toString());
  await accountPage.clickDepositFormButton();
  await accountPage.assertDepositSuccessfulMessageIsVisible();
  await accountPage.assertAccountLineContainsText(`Balance : ${deposit}`);

  await accountPage.clickWithdrawlButton();
  await accountPage.waitForWithdrawFormIsOpened();
  await accountPage.fillAmountInputField(withdraw.toString());
  await accountPage.clickWithdrawlFormButton();
  await accountPage.assertWithdrawSuccessfulMessageIsVisible();
  await accountPage.assertAccountLineContainsText(`Balance : ${deposit - withdraw}`);

  // Transactions table is not checked here: the app's date filter hides
  // transactions created within the same second (app bug).
});

test('Assert customer without account sees "open an account" message', async ({ page }) => {
  const addCustomerPage = new AddCustomerPage(page);
  const customerLoginPage = new CustomerLoginPage(page);
  const accountPage = new CustomerAccountPage(page);
  const firstName = faker.person.firstName();
  const lastName = faker.person.lastName();

  await addCustomerPage.open();
  await addCustomerPage.addCustomer(firstName, lastName, faker.location.zipCode());
  await customerLoginPage.open();
  await customerLoginPage.selectCustomer(`${firstName} ${lastName}`);
  await customerLoginPage.clickLoginButton();
  await accountPage.assertWelcomeMessageContainsText(`${firstName} ${lastName}`);
  await accountPage.assertNoAccountMessageIsVisible();
});

test('Assert Login button is hidden until customer is selected', async ({ page }) => {
  const customerLoginPage = new CustomerLoginPage(page);

  await customerLoginPage.open();
  await customerLoginPage.assertLoginButtonIsHidden();
  await customerLoginPage.selectCustomer('Harry Potter');
  await customerLoginPage.assertLoginButtonIsVisible();
});

test('Assert [Home] button returns to the main login page', async ({ page }) => {
  const bankHomePage = new BankHomePage(page);
  const customerLoginPage = new CustomerLoginPage(page);

  await customerLoginPage.open();
  await bankHomePage.clickHomeButton();
  await bankHomePage.waitForOpened();
  await bankHomePage.assertCustomerLoginButtonIsVisible();
  await bankHomePage.assertBankManagerLoginButtonIsVisible();
});
