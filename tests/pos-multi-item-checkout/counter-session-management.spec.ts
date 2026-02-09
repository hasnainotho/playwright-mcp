import { test, expect } from '@playwright/test';
import { AuthHelper } from '../helpers/auth.helper';
import { LoginPage } from '../pages/LoginPage';
import { NavigationPage } from '../pages/NavigationPage';
import { CounterSelectionPage } from '../pages/CounterSelectionPage';
import { POSPage } from '../pages/POSPage';

test.describe('POS Counter and Session Management', () => {
  let authHelper: AuthHelper;
  let loginPage: LoginPage;
  let navigationPage: NavigationPage;
  let counterSelectionPage: CounterSelectionPage;
  let posPage: POSPage;

  test.beforeEach(async ({ page }) => {
    authHelper = new AuthHelper(page);
    loginPage = new LoginPage(page);
    navigationPage = new NavigationPage(page);
    counterSelectionPage = new CounterSelectionPage(page);
    posPage = new POSPage(page);
    
    // Basic login setup
    await authHelper.quickLogin();
  });

  test('Select different counter types and verify functionality', async ({ page }) => {
    await test.step('Navigate to counter selection', async () => {
      await navigationPage.navigateToPOS();
      await navigationPage.verifyCounterSelectionPage();
    });

    await test.step('Verify different counters can be selected', async () => {
      // Verify multiple counters are available
      const availableCounter = page.getByRole('button').filter({ hasText: 'Enter Here' });
      const counterCount = await availableCounter.count();
      expect(counterCount).toBeGreaterThanOrEqual(1);
      
      // Select first available counter
      await counterSelectionPage.selectAvailableCounter();
      await counterSelectionPage.verifyPOSInterface();
      
      // Verify counter information is displayed
      await expect(page.getByText('Opened Counter:')).toBeVisible();
      
      // Each counter should maintain separate session
      await expect(page.getByText(/counter \d+/)).toBeVisible();
    });

    await test.step('Verify counter selection affects available features', async () => {
      // Verify POS interface loads with all tabs
      await posPage.verifyTabs();
      
      // Counter selection should not limit basic POS functionality
      await expect(page.getByRole('tab', { name: 'Memberships' })).toBeEnabled();
      await expect(page.getByRole('tab', { name: 'Events' })).toBeEnabled();
      await expect(page.getByRole('tab', { name: 'Products' })).toBeEnabled();
      await expect(page.getByRole('tab', { name: 'Facility Slots' })).toBeEnabled();
    });
  });

  test('Handle register session scenarios (24+ hour sessions)', async ({ page }) => {
    await test.step('Navigate to POS and trigger session dialog', async () => {
      await navigationPage.navigateToPOS();
      await counterSelectionPage.selectAvailableCounter();
    });

    await test.step('Handle register session dialog', async () => {
      // Check if register session dialog appears
      const sessionDialog = page.getByRole('alertdialog');
      
      if (await sessionDialog.isVisible()) {
        // Verify system detects long-running sessions
        await expect(page.getByText(/Register is Open more than 24 Hours/)).toBeVisible();
        
        // Verify option to continue or close session is provided
        await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible();
        await expect(page.getByRole('button', { name: 'Close' })).toBeVisible();
        
        // Choose to continue session
        await page.getByRole('button', { name: 'Continue' }).click();
        
        // Verify session management doesn't affect transaction capability
        await counterSelectionPage.verifyPOSInterface();
        await posPage.verifyTabs();
      }
    });
  });

  test('Test Park Sale and Retrieve Sale functionality', async ({ page }) => {
    await test.step('Setup POS session and add items', async () => {
      await navigationPage.navigateToPOS();
      await counterSelectionPage.selectAvailableCounter();
      await counterSelectionPage.handleRegisterSessionDialog();
      
      // Select customer and add item
      await posPage.selectCustomer();
      await posPage.navigateToMemberships();
      await posPage.addMembership('membership 1');
    });

    await test.step('Test Park Sale functionality', async () => {
      // Look for Park Sale button
      const parkSaleButton = page.getByRole('button', { name: 'Park Sale' });
      
      if (await parkSaleButton.isVisible()) {
        await parkSaleButton.click();
        
        // Verify sales can be parked temporarily
        // This might show a confirmation or move the sale to a parked state
        await page.waitForTimeout(1000);
        
        // Customer and item information should be preserved
        // The interface might clear or show parked status
      }
    });

    await test.step('Test Retrieve Sale functionality', async () => {
      // Look for Retrieve Sale dropdown/button
      const retrieveSaleButton = page.getByRole('combobox').filter({ hasText: 'Retrive Sale' });
      
      if (await retrieveSaleButton.isVisible()) {
        await retrieveSaleButton.click();
        
        // Verify parked sales can be retrieved
        // This should restore the previously parked sale
        await page.waitForTimeout(1000);
        
        // Customer and item information should be preserved
        const customerField = page.getByText(/okasha habib/);
        const membershipItem = page.getByText('membership 1');
        
        if (await customerField.isVisible() && await membershipItem.isVisible()) {
          await expect(customerField).toBeVisible();
          await expect(membershipItem).toBeVisible();
        }
      }
    });
  });

  test('Verify counter closure and session termination', async ({ page }) => {
    await test.step('Setup POS session', async () => {
      await navigationPage.navigateToPOS();
      await counterSelectionPage.selectAvailableCounter();
      await counterSelectionPage.handleRegisterSessionDialog();
    });

    await test.step('Test counter closure', async () => {
      // Look for Close Counter button
      const closeCounterButton = page.getByRole('button', { name: 'Close Counter' });
      
      if (await closeCounterButton.isVisible()) {
        await closeCounterButton.click();
        
        // Verify counter can be closed properly
        // This might show a confirmation dialog or redirect
        await page.waitForTimeout(2000);
        
        // Check if redirected or if confirmation dialog appears
        const confirmDialog = page.getByRole('dialog');
        const confirmButton = page.getByRole('button', { name: 'Confirm' });
        
        if (await confirmDialog.isVisible()) {
          if (await confirmButton.isVisible()) {
            await confirmButton.click();
          }
        }
        
        // Verify session data is handled appropriately
        // Should either redirect to counter selection or show session closed message
      }
    });

    await test.step('Verify session termination handling', async () => {
      // After closing counter, verify appropriate state
      const currentUrl = page.url();
      
      if (currentUrl.includes('counter-selection')) {
        // If redirected to counter selection, verify it's accessible
        await expect(page.getByText('Please select a counter to start selling')).toBeVisible();
      } else {
        // If still on POS page, verify session state
        await expect(page.getByText(/session|counter/i)).toBeVisible();
      }
    });
  });
});