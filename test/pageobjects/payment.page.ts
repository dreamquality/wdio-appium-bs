import { browser } from '@wdio/globals'
import Page from './page.js';

/**
 * Base Page Object for payment flows
 * Contains common payment methods and elements
 */

// Common payment selectors (Android)
const paymentMethodsScreen = "//android.widget.TextView[@text='Payment Methods' or @content-desc='Payment Methods']";
const addPaymentMethodBtn = "//android.widget.Button[@text='Add Payment Method' or @content-desc='Add Payment Method']";
const selectPaymentMethodBtn = "//android.widget.Button[@text='Select Payment Method' or @content-desc='Select Payment Method']";
const payNowBtn = "//android.widget.Button[@text='Pay Now' or @content-desc='Pay Now']";
const confirmPaymentBtn = "//android.widget.Button[@text='Confirm Payment' or @content-desc='Confirm Payment']";
const paymentSuccessMessage = "//android.widget.TextView[@text='Payment Successful' or contains(@text, 'Success')]";
const paymentFailureMessage = "//android.widget.TextView[@text='Payment Failed' or contains(@text, 'Failed')]";
const paymentAmountField = "//android.widget.EditText[contains(@resource-id, 'amount') or contains(@content-desc, 'amount')]";

// Common payment selectors (iOS)
const paymentMethodsScreenIos = "~Payment Methods";
const addPaymentMethodBtnIos = "~Add Payment Method";
const selectPaymentMethodBtnIos = "~Select Payment Method";
const payNowBtnIos = "~Pay Now";
const confirmPaymentBtnIos = "~Confirm Payment";
const paymentSuccessMessageIos = "~Payment Successful";
const paymentFailureMessageIos = "~Payment Failed";
const paymentAmountFieldIos = "~Amount";

class Payment extends Page {

  /**
   * Check if payment methods screen is displayed
   */
  public async isPaymentMethodsScreenDisplayed(): Promise<boolean> {
    return browser.isAndroid ? 
      await this.isElementDisplayed(paymentMethodsScreen) :
      await this.isElementDisplayed(paymentMethodsScreenIos);
  }

  /**
   * Wait for payment methods screen to be displayed
   */
  public async waitForPaymentMethodsScreen(timeout: number = 15000): Promise<void> {
    try {
      if (browser.isAndroid) {
        await this.waitUntilElementDisplayed(paymentMethodsScreen, timeout);
      } else {
        await this.waitUntilElementDisplayed(paymentMethodsScreenIos, timeout);
      }
    } catch (error) {
      console.log('Payment methods screen wait timeout');
      await this.takeDebugScreenshot('payment_methods_screen_wait_failed');
      throw error;
    }
  }

  /**
   * Click Add Payment Method button
   */
  public async clickAddPaymentMethod(): Promise<void> {
    try {
      if (browser.isAndroid) {
        await this.clickElement(addPaymentMethodBtn);
      } else {
        await this.clickElement(addPaymentMethodBtnIos);
      }
      await browser.pause(2000);
    } catch (error) {
      console.log('Failed to click Add Payment Method button:', (error as Error).message);
      await this.takeDebugScreenshot('add_payment_method_click_failed');
      throw error;
    }
  }

  /**
   * Click Select Payment Method button
   */
  public async clickSelectPaymentMethod(): Promise<void> {
    try {
      if (browser.isAndroid) {
        await this.clickElement(selectPaymentMethodBtn);
      } else {
        await this.clickElement(selectPaymentMethodBtnIos);
      }
      await browser.pause(2000);
    } catch (error) {
      console.log('Failed to click Select Payment Method button:', (error as Error).message);
      await this.takeDebugScreenshot('select_payment_method_click_failed');
      throw error;
    }
  }

  /**
   * Enter payment amount
   */
  public async enterPaymentAmount(amount: string): Promise<void> {
    try {
      const amountField = browser.isAndroid ? paymentAmountField : paymentAmountFieldIos;
      await this.waitUntilElementDisplayed(amountField, 10000);
      await this.setElementInputValue(amountField, amount);
      await browser.pause(1000);
    } catch (error) {
      console.log('Failed to enter payment amount:', (error as Error).message);
      await this.takeDebugScreenshot('payment_amount_input_failed');
      throw error;
    }
  }

  /**
   * Click Pay Now button
   */
  public async clickPayNow(): Promise<void> {
    try {
      if (browser.isAndroid) {
        await this.waitUntilElementDisplayed(payNowBtn, 10000);
        await this.clickElement(payNowBtn);
      } else {
        await this.waitUntilElementDisplayed(payNowBtnIos, 10000);
        await this.clickElement(payNowBtnIos);
      }
      await browser.pause(2000);
    } catch (error) {
      console.log('Failed to click Pay Now button:', (error as Error).message);
      await this.takeDebugScreenshot('pay_now_click_failed');
      throw error;
    }
  }

  /**
   * Click Confirm Payment button
   */
  public async clickConfirmPayment(): Promise<void> {
    try {
      if (browser.isAndroid) {
        await this.waitUntilElementDisplayed(confirmPaymentBtn, 10000);
        await this.clickElement(confirmPaymentBtn);
      } else {
        await this.waitUntilElementDisplayed(confirmPaymentBtnIos, 10000);
        await this.clickElement(confirmPaymentBtnIos);
      }
      await browser.pause(3000); // Wait for payment processing
    } catch (error) {
      console.log('Failed to click Confirm Payment button:', (error as Error).message);
      await this.takeDebugScreenshot('confirm_payment_click_failed');
      throw error;
    }
  }

  /**
   * Check if payment was successful
   */
  public async isPaymentSuccessful(): Promise<boolean> {
    try {
      if (browser.isAndroid) {
        return await this.isElementDisplayed(paymentSuccessMessage);
      } else {
        return await this.isElementDisplayed(paymentSuccessMessageIos);
      }
    } catch (error) {
      console.log('Payment success message not found');
      return false;
    }
  }

  /**
   * Wait for payment success message
   */
  public async waitForPaymentSuccess(timeout: number = 15000): Promise<void> {
    try {
      if (browser.isAndroid) {
        await this.waitUntilElementDisplayed(paymentSuccessMessage, timeout);
      } else {
        await this.waitUntilElementDisplayed(paymentSuccessMessageIos, timeout);
      }
      console.log('Payment successful!');
    } catch (error) {
      console.log('Payment success message wait timeout');
      await this.takeDebugScreenshot('payment_success_wait_failed');
      throw error;
    }
  }

  /**
   * Check if payment failed
   */
  public async isPaymentFailed(): Promise<boolean> {
    try {
      if (browser.isAndroid) {
        return await this.isElementDisplayed(paymentFailureMessage);
      } else {
        return await this.isElementDisplayed(paymentFailureMessageIos);
      }
    } catch (error) {
      return false;
    }
  }

  /**
   * Get payment result message
   */
  public async getPaymentResultMessage(): Promise<string> {
    try {
      if (await this.isPaymentSuccessful()) {
        return browser.isAndroid ? 
          await this.getElementText(paymentSuccessMessage) :
          await this.getElementText(paymentSuccessMessageIos);
      } else if (await this.isPaymentFailed()) {
        return browser.isAndroid ? 
          await this.getElementText(paymentFailureMessage) :
          await this.getElementText(paymentFailureMessageIos);
      }
      return 'Unknown payment result';
    } catch (error) {
      console.log('Failed to get payment result message:', (error as Error).message);
      return 'Error getting payment result';
    }
  }

  /**
   * Handle payment permissions/alerts
   */
  public async handlePaymentPermissions(): Promise<void> {
    try {
      // Wait a moment for any permission dialogs to appear
      await browser.pause(2000);
      
      // Try to accept any alerts/permissions
      try {
        const alertText = await browser.getAlertText();
        if (alertText) {
          console.log('Alert detected:', alertText);
          await this.clickAcceptAlert();
        }
      } catch (e) {
        // No alert present
      }
    } catch (error) {
      console.log('No payment permissions to handle');
    }
  }

  /**
   * Verify payment elements are loaded
   */
  public async verifyPaymentPageLoaded(): Promise<boolean> {
    try {
      // Check if any payment-related elements are present
      const elements = browser.isAndroid ? 
        [paymentMethodsScreen, addPaymentMethodBtn, selectPaymentMethodBtn] :
        [paymentMethodsScreenIos, addPaymentMethodBtnIos, selectPaymentMethodBtnIos];
      
      for (const element of elements) {
        if (await this.isElementDisplayed(element)) {
          console.log('Payment page loaded successfully');
          return true;
        }
      }
      
      console.log('Payment page not loaded - no payment elements found');
      return false;
    } catch (error) {
      console.log('Error verifying payment page:', (error as Error).message);
      return false;
    }
  }

  /**
   * Navigate back from payment screen
   */
  public async navigateBackFromPayment(): Promise<void> {
    try {
      if (browser.isAndroid) {
        await this.clickAndroidBackBtn();
      } else {
        // iOS back navigation - implement based on your app
        console.log('iOS back navigation should be implemented based on app requirements');
      }
      await browser.pause(1000);
    } catch (error) {
      console.log('Failed to navigate back from payment:', (error as Error).message);
    }
  }
}

export default new Payment();
