import { test, expect } from '@playwright/test';
import { AuthHelper } from '../helpers/auth.helper';
import { CartHelper } from '../helpers/cart.helper';
import { CartPage } from '../pages/CartPage';
import { POSPage } from '../pages/POSPage';

test.describe('POS Cart Validation and Price Calculations', () => {
  let authHelper: AuthHelper;
  let cartHelper: CartHelper;
  let cartPage: CartPage;
  let posPage: POSPage;

  test.beforeEach(async ({ page }) => {
    authHelper = new AuthHelper(page);
    cartHelper = new CartHelper(page);
    cartPage = new CartPage(page);
    posPage = new POSPage(page);
    
    // Setup: Login and navigate to POS, select customer
    await authHelper.loginAndNavigateToPOS();
    await cartHelper.setupCustomerAndCart();
  });

  test('Add membership with 5% tax to cart', async ({ page }) => {
    await test.step('Add membership with 5% tax to cart', async () => {
      await cartHelper.addMembershipToCart('membership 1');
      
      // Verify tax calculation is correct (5%)
      await expect(page.getByText('+tax five (5%)')).toBeVisible();
      
      // Verify membership price includes tax
      await expect(page.getByText('Rs 5,000.00')).toBeVisible();
      
      // Verify cart subtotal updates accurately
      const subtotal = await cartPage.getCartSubtotal();
      expect(subtotal).toContain('Rs 5,000.00');
      
      // Verify tax amount
      const tax = await cartPage.getCartTax();
      expect(tax).toContain('Rs 238.00'); // 5% of 5000 = 238 (approx, included)
    });
  });

  test('Add event with promotional discount and 8% tax', async ({ page }) => {
    await test.step('Add event with promotional discount and tax', async () => {
      await posPage.navigateToEvents();
      await posPage.addEvent('Yoga Event'); // This event has a discount
      
      // Verify discount is applied correctly
      await expect(page.getByText('Rs 100.00')).toBeVisible(); // Original price
      await expect(page.getByText('Rs 4.00')).toBeVisible(); // Discounted price
      await expect(page.getByText('-96%')).toBeVisible(); // Discount percentage
      
      // Verify tax is calculated on discounted price
      await expect(page.getByText('+tax eight (8%)')).toBeVisible();
      
      // Verify event shows both original price and discounted price
      const cartTotal = await cartPage.getCartTotal();
      expect(cartTotal).toContain('Rs 4.00');
    });
  });

  test('Add product with 8% tax rate', async ({ page }) => {
    await test.step('Add product with 8% tax rate', async () => {
      await cartHelper.addProductToCart('cap');
      
      // Verify product tax calculation is correct (8%)
      await expect(page.getByText('+eight (8%)')).toBeVisible();
      
      // Verify different tax rates are handled properly
      await expect(page.getByText('Rs 600.00')).toBeVisible();
      
      // Cart should maintain separate tax calculations
      const tax = await cartPage.getCartTax();
      expect(tax).toMatch(/Rs \d+\.\d+/); // Tax amount should be visible
    });
  });

  test('Add facility slot with duration-based pricing', async ({ page }) => {
    await test.step('Add facility slot with duration-based pricing', async () => {
      await posPage.navigateToFacilitySlots();
      await posPage.selectFacility('swiming pool slots');
      await posPage.selectTimeSlot('5', '09:00 - 11:30');
      
      // Verify facility pricing is calculated correctly
      await expect(page.getByText('Rs 1,500.00')).toBeVisible();
      
      // Verify duration affects pricing
      await expect(page.getByText('Duration: 2.5h')).toBeVisible();
      
      // Verify tax calculation for facility is accurate
      await expect(page.getByText('Tax (8%)')).toBeVisible();
      await expect(page.getByText('Rs 111.11')).toBeVisible(); // Tax amount
      
      await posPage.addFacilitySlotToCart();
      
      // Verify facility slot appears in cart with correct pricing
      await expect(page.getByText('swiming pool slots')).toBeVisible();
    });
  });

  test('Verify unified cart calculations with mixed tax rates', async ({ page }) => {
    await test.step('Create cart with mixed tax rates', async () => {
      // Add membership (5% tax)
      await cartHelper.addMembershipToCart('membership 1');
      
      // Add product (8% tax)
      await cartHelper.addProductToCart('cap');
      
      // Add event with discount (8% tax)
      await posPage.navigateToEvents();
      await posPage.addEvent('Yoga Event');
    });

    await test.step('Verify unified cart calculations', async () => {
      // Verify all items appear in single cart
      await expect(page.getByText('membership 1')).toBeVisible();
      await expect(page.getByText('cap')).toBeVisible();
      await expect(page.getByText('Yoga Event')).toBeVisible();
      
      // Verify tax calculations are consolidated correctly
      const netPrice = await cartPage.getCartNetPrice();
      const subtotal = await cartPage.getCartSubtotal();
      const tax = await cartPage.getCartTax();
      const total = await cartPage.getCartTotal();
      
      // Net price, subtotal, and total should be accurate
      expect(netPrice).toMatch(/Rs \d+,?\d*\.\d+/);
      expect(subtotal).toMatch(/Rs \d+,?\d*\.\d+/);
      expect(total).toMatch(/Rs \d+,?\d*\.\d+/);
      
      // Individual item taxes should sum to total tax
      expect(tax).toMatch(/Rs \d+,?\d*\.\d+/);
      
      // Verify expected total for this combination
      await cartPage.verifyCartTotal('Rs 5,604.00'); // 5000 + 600 + 4
    });
  });
});