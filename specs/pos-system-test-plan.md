# POS System End-to-End Test Plan

## Application Overview

**Application URL:** https://fitnfi.q-solutions.pk

A comprehensive end-to-end test plan for the FitnFi POS (Point of Sale) system that validates multi-item checkout with unified cart functionality. The system handles memberships, events, products, and facility slot bookings in a single consolidated transaction with proper tax calculations, payment processing, and invoice generation.

## Prerequisites

### Add-on Configuration Setup

Before running add-on validation tests, facility add-ons must be configured through the admin interface:

1. Navigate to **Facility Management** in the admin panel
2. Select **Facility** from the menu
3. Choose **Create or Update Facility Schedule**
4. Configure inclusive/exclusive add-ons for facilities as needed:
   - **Inclusive Add-ons**: Add-ons that are included in the base price
   - **Exclusive Add-ons**: Add-ons that show as additional charges
5. Save the facility schedule configuration

Once configured, add-ons will be visible in the POS Facility Slots interface and can be tested.

## Test Scenarios

### 1. POS Multi-Item Checkout Suite

**Seed:** `tests/seed.spec.ts`

#### 1.1. Complete Multi-Item POS Checkout Flow

**File:** `tests/pos-multi-item-checkout/complete-pos-flow.spec.ts`

**Steps:**
  1. Navigate to the POS system base URL (https://fitnfi.q-solutions.pk)
    - expect: Page loads successfully
    - expect: Login form is visible
    - expect: Page title shows 'Login | FitnFi'
  2. Enter login credentials - Email: muwaqar.qsol@gmail.com, Password: ABCabc123@
    - expect: Credentials are accepted
    - expect: User is redirected to dashboard
    - expect: Dashboard page loads with navigation menu
  3. Click on 'Point of Sale' option in the navigation menu
    - expect: Redirected to /counter-selection URL
    - expect: Counter selection page displays
    - expect: Multiple counters are visible
  4. Select an available counter (one marked as 'Enter Here')
    - expect: Counter is selected successfully
    - expect: Redirected to POS sell interface (/admin/pos/sell/)
    - expect: POS interface loads with tabs visible
  5. Handle register session dialog if prompted (Click 'Continue' for existing session)
    - expect: Dialog is dismissed
    - expect: POS interface is fully accessible
    - expect: Tabs are clickable
  6. Select a customer from the customer dropdown
    - expect: Customer dropdown opens
    - expect: Customer list is displayed
    - expect: Selected customer appears in the field
  7. Navigate to Memberships tab and add membership 1 (Rs 5,000.00) to cart
    - expect: Membership is added to cart
    - expect: Cart shows membership 1 with correct price Rs 5,000.00
    - expect: Tax calculation (5%) is applied
    - expect: Cart total updates
  8. Navigate to Events tab and add Yoga Event (Rs 4.00) to cart
    - expect: Event is added to cart
    - expect: Cart shows Yoga Event with discounted price Rs 4.00
    - expect: Tax calculation (8%) is applied
    - expect: Cart total updates to Rs 5,004.00
  9. Add Cricket League event (Rs 1,000.00) to cart
    - expect: Second event is added to cart
    - expect: Cart shows Cricket League with price Rs 1,000.00
    - expect: Tax calculation (5%) is applied
    - expect: Cart total updates to Rs 6,004.00
  10. Navigate to Products tab and add cap product (Rs 600.00) to cart
    - expect: Product is added to cart
    - expect: Cart shows cap with price Rs 600.00
    - expect: Tax calculation (8%) is applied
    - expect: Cart total updates to Rs 6,604.00
  11. Navigate to Facility Slots tab and select 'swiming pool slots' facility
    - expect: Facility dropdown opens
    - expect: Swimming pool slots option is available
    - expect: Facility is selected
    - expect: Time slot selection becomes available
  12. Select date (Feb 5, 2026) and time slot (09:00 - 11:30) for swimming pool
    - expect: Date picker opens
    - expect: Available dates are shown
    - expect: Time slot selection shows available slots
    - expect: Slot details display with pricing (Rs 1,500.00)
  13. Add facility slot to cart
    - expect: Facility slot is added to cart
    - expect: Cart shows facility booking details
    - expect: Final cart total updates to Rs 8,104.00
    - expect: All items display in unified cart
  14. Verify unified cart contains all items: membership, 2 events, 1 product, 1 facility slot
    - expect: Cart displays 5 items total
    - expect: Net price shows Rs 8,104.00
    - expect: Tax (included) shows Rs 442.00
    - expect: All item categories are represented
  15. Click Checkout button to initiate payment process
    - expect: Checkout page loads
    - expect: Customer information is displayed correctly
    - expect: Order summary shows all 5 items
    - expect: Tax breakdown is accurate
    - expect: Payment methods are available
  16. Select 'cash' as payment method
    - expect: Cash payment option is selected
    - expect: Payment amount dialog appears
    - expect: Amount to pay shows Rs 8,104.00
    - expect: Quick payment buttons are available
  17. Select exact payment amount (Rs 8,104.00)
    - expect: Payment amount is recorded
    - expect: Amount to pay becomes Rs 0.00
    - expect: Payment method shows 'cash - Rs 8,104.00'
    - expect: Complete Checkout button becomes active
  18. Click 'Complete Checkout' to finalize transaction
    - expect: Payment is processed successfully
    - expect: Payment #116 recorded successfully message appears
    - expect: Receipt created successfully notification
    - expect: Facility slot booking confirmation
  19. Verify post-payment validations and available actions
    - expect: Facility slot is confirmed and booked
    - expect: Receipt generation is successful
    - expect: Post-checkout actions available (Print Receipt, Assign Memberships)
    - expect: Single consolidated invoice is generated

#### 1.2. POS Cart Validation and Price Calculations

**File:** `tests/pos-multi-item-checkout/cart-validation.spec.ts`

**Steps:**
  1. Add membership with 5% tax to cart
    - expect: Tax calculation is correct
    - expect: Membership price includes tax
    - expect: Cart subtotal updates accurately
  2. Add event with promotional discount and 8% tax
    - expect: Discount is applied correctly
    - expect: Tax is calculated on discounted price
    - expect: Event shows original price and discounted price
  3. Add product with 8% tax rate
    - expect: Product tax calculation is correct
    - expect: Different tax rates are handled properly
    - expect: Cart maintains separate tax calculations
  4. Add facility slot with duration-based pricing
    - expect: Facility pricing is calculated correctly
    - expect: Duration (2.5h) affects pricing
    - expect: Tax calculation for facility is accurate
  5. Verify unified cart calculations with mixed tax rates
    - expect: All items appear in single cart
    - expect: Tax calculations are consolidated correctly
    - expect: Net price, subtotal, and total are accurate
    - expect: Individual item taxes sum to total tax

#### 1.3. POS Add-ons and Inclusive/Exclusive Options

**File:** `tests/pos-multi-item-checkout/addons-validation.spec.ts`

**Prerequisites:**
- Facility add-ons must be configured through Facility Management → Facility → Create or Update Facility Schedule

**Steps:**
  1. Verify add-on configuration setup (optional pre-check)
    - expect: Navigate to Facility Management if needed
    - expect: Verify facilities have add-ons configured
    - expect: Return to POS interface for testing
  2. Attempt to add facility slots with inclusive add-ons if available
    - expect: Add-on options are displayed in facility slot selection
    - expect: Inclusive add-ons are included in base price
    - expect: Price calculations reflect add-on inclusions
    - expect: No additional charges for inclusive add-ons
  3. Attempt to add facility slots with exclusive add-ons if available
    - expect: Exclusive add-ons show as optional selections
    - expect: Additional charges are displayed for exclusive add-ons
    - expect: Base price plus add-on charges are calculated correctly
    - expect: Cart reflects total including selected exclusive add-ons
  4. Test multiple facility slots from same facility with add-on combinations
    - expect: Multiple slots can be booked with different add-on combinations
    - expect: Each slot maintains individual pricing with respective add-ons
    - expect: Cart shows all facility bookings with add-on details separately
  5. Test multiple facility slots from different facilities with add-on variations
    - expect: Different facilities can have different add-on configurations
    - expect: Each facility's add-on pricing structure is maintained
    - expect: All facility bookings with add-ons appear in unified cart

#### 1.4. POS Payment Methods Validation

**File:** `tests/pos-multi-item-checkout/payment-methods.spec.ts`

**Steps:**
  1. Test checkout with cash payment method
    - expect: Cash payment is processed successfully
    - expect: Exact amount payment works
    - expect: Change calculation is accurate if overpaid
  2. Test checkout with credit card payment method
    - expect: Credit card option is available
    - expect: Payment processing interface appears
    - expect: Transaction completion is handled
  3. Test checkout with bank transfer payment method
    - expect: Bank transfer option is functional
    - expect: Appropriate payment interface is provided
    - expect: Transaction is recorded properly
  4. Test checkout with multiple payment methods if supported
    - expect: Split payments are handled correctly
    - expect: Multiple payment entries are recorded
    - expect: Total payment equals transaction amount

#### 1.5. POS Counter and Session Management

**File:** `tests/pos-multi-item-checkout/counter-session-management.spec.ts`

**Steps:**
  1. Select different counter types and verify functionality
    - expect: Different counters can be selected
    - expect: Each counter maintains separate session
    - expect: Counter selection affects available features
  2. Handle register session scenarios (24+ hour sessions)
    - expect: System detects long-running sessions
    - expect: Option to continue or close session is provided
    - expect: Session management doesn't affect transaction capability
  3. Test Park Sale and Retrieve Sale functionality
    - expect: Sales can be parked temporarily
    - expect: Parked sales can be retrieved
    - expect: Customer and item information is preserved
  4. Verify counter closure and session termination
    - expect: Counter can be closed properly
    - expect: Active transactions are handled appropriately
    - expect: Session data is preserved or cleared as expected

#### 1.6. POS Error Handling and Edge Cases

**File:** `tests/pos-multi-item-checkout/error-handling.spec.ts`

**Steps:**
  1. Attempt checkout without selecting customer
    - expect: Error validation prevents checkout
    - expect: Clear error message is displayed
    - expect: User is prompted to select customer
  2. Try to add items when cart is empty vs full
    - expect: Items can be added to empty cart
    - expect: Additional items can be added to existing cart
    - expect: Cart capacity limits are handled if any
  3. Test unavailable facility slots or sold-out events
    - expect: Unavailable items show appropriate status
    - expect: Error messages are clear
    - expect: Alternative options are suggested if available
  4. Simulate network interruption during checkout
    - expect: Transaction state is preserved
    - expect: Appropriate error handling occurs
    - expect: User can retry or recover transaction
  5. Test quantity modifications for applicable items
    - expect: Quantity can be increased/decreased where allowed
    - expect: Price calculations update correctly
    - expect: Remove item functionality works

#### 1.7. POS Receipt and Invoice Generation

**File:** `tests/pos-multi-item-checkout/receipt-invoice.spec.ts`

**Steps:**
  1. Complete transaction and verify receipt generation
    - expect: Receipt is generated successfully
    - expect: All purchased items are listed
    - expect: Customer information is included
    - expect: Payment details are accurate
  2. Verify consolidated invoice contains all item categories
    - expect: Single invoice covers all purchases
    - expect: Membership, events, products, and facility slots are all included
    - expect: Tax breakdown is detailed
    - expect: Payment method is documented
  3. Test receipt printing functionality
    - expect: Print receipt option is available
    - expect: Receipt formatting is proper
    - expect: All transaction details are included
  4. Verify transaction logging and record keeping
    - expect: Transaction is logged with unique ID
    - expect: All item statuses are updated (sold, booked, activated)
    - expect: Audit trail is maintained
