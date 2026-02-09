import { Page } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { NavigationPage } from '../pages/NavigationPage';
import { CounterSelectionPage } from '../pages/CounterSelectionPage';

export class AuthHelper {
  constructor(private page: Page) { }

  async loginAndNavigateToPOS(
    email: string = 'muwaqar.qsol@gmail.com',
    password: string = 'ABCabc123@'
  ) {
    const loginPage = new LoginPage(this.page);
    const navigationPage = new NavigationPage(this.page);
    const counterSelectionPage = new CounterSelectionPage(this.page);

    // Navigate to login page
    await loginPage.navigate();
    await loginPage.verifyLoginPage();

    // Login with credentials
    await loginPage.login(email, password);
    await loginPage.verifyDashboard();

    // Navigate to POS
    await navigationPage.navigateToPOS();
    await navigationPage.verifyCounterSelectionPage();

    // Select counter and handle session
    await counterSelectionPage.selectAvailableCounter();
    await counterSelectionPage.handleRegisterSessionDialog();
    await counterSelectionPage.handleModalOverlays();
    await counterSelectionPage.verifyPOSInterface();
  }

  async quickLogin(email: string = 'muwaqar.qsol@gmail.com', password: string = 'ABCabc123@') {
    const loginPage = new LoginPage(this.page);

    await loginPage.navigate();
    await loginPage.login(email, password);
    await loginPage.verifyDashboard();
  }
}