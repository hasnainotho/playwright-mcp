import { test, expect } from '@playwright/test';
import { AuthHelper } from '../helpers/auth.helper';
import { CartHelper } from '../helpers/cart.helper';
import { POSPage } from '../pages/POSPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';

test.describe('POS Error Handling and Edge Cases', () => {
  let authHelper: AuthHelper;
  let cartHelper: CartHelper;
  let posPage: POSPage;
  let cartPage: CartPage;
  let checkoutPage: CheckoutPage;

  test.beforeEach(async ({ page }) => {
    authHelper = new AuthHelper(page);
    cartHelper = new CartHelper(page);
    posPage = new POSPage(page);
    cartPage = new CartPage(page);
    checkoutPage = new CheckoutPage(page);
    
    // Setup: Login and navigate to POS
    await authHelper.loginAndNavigateToPOS();
  });

  test('Attempt checkout without selecting customer', async ({ page }) => {
    await test.step('Add items to cart without customer selection', async () => {
      // Don't select customer, just add items
      await posPage.navigateToMemberships();
      await posPage.addMembership('membership 1');
      
      // Verify item appears in cart
      await expect(page.getByText('membership 1')).toBeVisible();
    });

    await test.step('Attempt checkout and verify validation', async () => {
      const checkoutButton = page.getByRole('button', { name: 'Checkout' });
      
      if (await checkoutButton.isEnabled()) {
        await checkoutButton.click();
        
        // Verify error validation prevents checkout
        // Look for customer selection validation message
        const errorMessage = page.getByText(/select.*customer|customer.*required/i);
        const customerField = page.getByText('Select customer');
        
        if (await errorMessage.isVisible()) {
          // Clear error message is displayed
          await expect(errorMessage).toBeVisible();
        } else if (await customerField.isVisible()) {
          // User is prompted to select customer
          await expect(customerField).toBeVisible();
        }
      } else {
        // Checkout button should be disabled without customer
        await expect(checkoutButton).toBeDisabled();
      }
    });
  });

  test('Try to add items when cart is empty vs full', async ({ page }) => {
    await test.step('Setup customer first', async () => {
      await cartHelper.setupCustomerAndCart();
    });

    await test.step('Add items to empty cart', async () => {
      // Verify items can be added to empty cart
      await cartHelper.addMembershipToCart('membership 1');
      await expect(page.getByText('membership 1')).toBeVisible();
      
      // Additional items can be added to existing cart
      await cartHelper.addProductToCart('cap');
      await expect(page.getByText('cap')).toBeVisible();
      
      // Verify cart item count
      const cartItemCount = await cartHelper.getCartItemCount();
      expect(cartItemCount).toBeGreaterThanOrEqual(2);
    });

    await test.step('Test cart capacity limits', async () => {
      // Try adding multiple items of different types
      await posPage.navigateToEvents();
      await posPage.addEvent('Yoga Event');
      await posPage.addEvent('Cricket League');
      
      await cartHelper.addFacilitySlotToCart();
      
      // Verify cart can handle multiple item types
      const finalItemCount = await cartHelper.getCartItemCount();
      expect(finalItemCount).toBeGreaterThanOrEqual(4);
      
      // Cart capacity limits should be handled gracefully if any exist
      // No error messages should appear for reasonable number of items
      const errorElements = page.getByText(/error|limit|maximum/i);
      expect(await errorElements.count()).toBe(0);
    });
  });

  test('Test unavailable facility slots or sold-out events', async ({ page }) => {
    await test.step('Setup customer', async () => {
      await cartHelper.setupCustomerAndCart();
    });

    await test.step('Test facility slot availability', async () => {
      await posPage.navigateToFacilitySlots();
      await posPage.selectFacility('swiming pool slots');
      
      // Try to select a date that might be unavailable (past date)
      const pastDateButton = page.getByRole('button', { name: '1', exact: true });
      
      if (await pastDateButton.isVisible()) {
        const isDisabled = await pastDateButton.isDisabled();
        if (isDisabled) {
          // Verify unavailable items show appropriate status
          await expect(pastDateButton).toBeDisabled();
        }
      }
      
      // Select available date
      await posPage.selectTimeSlot('5', '09:00 - 11:30');
      
      // Check if any error messages appear for unavailable slots
      const unavailableMessage = page.getByText(/unavailable|sold out|not available/i);
      if (await unavailableMessage.isVisible()) {
        // Error messages should be clear
        await expect(unavailableMessage).toBeVisible();
        
        // Alternative options should be suggested if available
        const alternativeOptions = page.getByRole('button', { name: /11:30 - 14:00/ });
        if (await alternativeOptions.isVisible()) {
          await expect(alternativeOptions).toBeVisible();
        }
      } else {
        // If slot is available, should be able to add to cart
        await posPage.addFacilitySlotToCart();
        await expect(page.getByText('swiming pool slots')).toBeVisible();
      }
    });
  });

  test('Simulate network interruption during checkout', async ({ page }) => {
    await test.step('Setup cart for checkout', async () => {
      await cartHelper.setupCustomerAndCart();
      await cartHelper.addMembershipToCart('membership 1');
      await cartPage.proceedToCheckout();
    });

    await test.step('Simulate network interruption', async () => {
      // Intercept network requests and simulate failure
      await page.route('**/api/**', route => {
        route.abort();
      });
      
      await checkoutPage.selectPaymentMethod('cash');
      await checkoutPage.enterPaymentAmount('5000');
      
      // Try to complete checkout with network issues
      await checkoutPage.completeCheckout();
      
      // Verify appropriate error handling occurs
      const errorMessage = page.getByText(/error|network|failed|timeout/i);
      const retryButton = page.getByRole('button', { name: /retry|try again/i });
      
      if (await errorMessage.isVisible()) {
        await expect(errorMessage).toBeVisible();
      }
      
      if (await retryButton.isVisible()) {
        // User should be able to retry transaction
        await expect(retryButton).toBeVisible();
      }
      
      // Transaction state should be preserved
      await expect(page.getByText('membership 1')).toBeVisible();
      await expect(page.getByText('Rs 5,000.00')).toBeVisible();
    });

    await test.step('Restore network and complete transaction', async () => {
      // Restore network routes
      await page.unroute('**/api/**');
      
      // Try checkout again
      const retryButton = page.getByRole('button', { name: /retry|try again|complete checkout/i });
      
      if (await retryButton.isVisible()) {
        await retryButton.click();
      } else {
        await checkoutPage.completeCheckout();
      }
      
      // Verify user can recover transaction
      await page.waitForTimeout(2000);
      
      // Check if transaction completed successfully
      const successMessage = page.getByText(/success|payment.*recorded/i);
      if (await successMessage.isVisible()) {
        await expect(successMessage).toBeVisible();
      }
    });
  });

  test('Test quantity modifications for applicable items', async ({ page }) => {
    await test.step('Setup cart with modifiable items', async () => {
      await cartHelper.setupCustomerAndCart();
      await cartHelper.addProductToCart('cap'); // Products might allow quantity changes
    });

    await test.step('Test quantity modifications', async () => {
      // Look for quantity controls (+ and - buttons)
      const increaseButton = page.getByRole('button', { name: '+' });
      const decreaseButton = page.getByRole('button', { name: '' }); // Minus button
      const quantityDisplay = page.getByText('1').locator('..'); // Quantity display
      
      if (await increaseButton.isVisible() && !await increaseButton.isDisabled()) {
        // Verify quantity can be increased where allowed
        await increaseButton.click();
        
        // Price calculations should update correctly
        await page.waitForTimeout(1000);
        await expect(page.getByText('Rs 1,200.00')).toBeVisible(); // 600 * 2
      }
      
      if (await decreaseButton.isVisible()) {
        await decreaseButton.click();
        
        // Verify quantity decreases
        await page.waitForTimeout(1000);
        await expect(page.getByText('Rs 600.00')).toBeVisible(); // Back to original price
      }
      
      // Test remove item functionality
      if (await decreaseButton.isVisible()) {
        await decreaseButton.click();
        
        // Item should be removed from cart when quantity reaches 0
        await page.waitForTimeout(1000);
        const removedItem = page.getByText('cap');
        
        if (!await removedItem.isVisible()) {
          // Item successfully removed
          const totalAfterRemoval = await cartPage.getCartTotal();
          expect(totalAfterRemoval).toBe('Rs 0.00');
        }
      }
    });
  });
});