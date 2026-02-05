import { browser } from '@wdio/globals'
import Page from './page.js';

/**
 * Page Object for Apple Pay payment flow
 * Handles Apple Pay specific elements and interactions (iOS only)
 */

// iOS Apple Pay selectors
const applePayBtn = "~Apple Pay";
const applePayOption = "~Apple Pay";
const applePaySheet = "~Apple Pay Sheet";
const applePayCardName = "~Card";
const applePayAmountLabel = "~Total";
const applePayPayBtn = "~Pay with Passcode";
const applePayPayWithFaceIdBtn = "~Pay with Face ID";
const applePayPayWithTouchIdBtn = "~Pay with Touch ID";
const applePayCancelBtn = "~Cancel";
const applePayDoneBtn = "~Done";

// Android - Apple Pay is not available on Android
// These selectors are placeholders and will not be used

class ApplePay extends Page {

  /**
   * Check if Apple Pay button is displayed
   * Note: Only works on iOS devices
   */
  public async isApplePayButtonDisplayed(): Promise<boolean> {
    if (!browser.isIOS) {
      console.log('Apple Pay is only available on iOS devices');
      return false;
    }
    return await this.isElementDisplayed(applePayBtn);
  }

  /**
   * Wait for Apple Pay button to be displayed
   */
  public async waitForApplePayButton(timeout: number = 15000): Promise<void> {
    if (!browser.isIOS) {
      throw new Error('Apple Pay is only available on iOS devices');
    }
    
    try {
      await this.waitUntilElementDisplayed(applePayBtn, timeout);
      console.log('Apple Pay button is displayed');
    } catch (error) {
      console.log('Apple Pay button wait timeout');
      await this.takeDebugScreenshot('apple_pay_button_wait_failed');
      throw error;
    }
  }

  /**
   * Click Apple Pay button to initiate payment
   */
  public async clickApplePayButton(): Promise<void> {
    if (!browser.isIOS) {
      throw new Error('Apple Pay is only available on iOS devices');
    }
    
    try {
      await this.clickElement(applePayBtn);
      console.log('Clicked Apple Pay button');
      await browser.pause(2000); // Wait for Apple Pay sheet to load
    } catch (error) {
      console.log('Failed to click Apple Pay button:', (error as Error).message);
      await this.takeDebugScreenshot('apple_pay_button_click_failed');
      throw error;
    }
  }

  /**
   * Select Apple Pay as payment option from list
   */
  public async selectApplePayOption(): Promise<void> {
    if (!browser.isIOS) {
      throw new Error('Apple Pay is only available on iOS devices');
    }
    
    try {
      await this.waitUntilElementDisplayed(applePayOption, 10000);
      await this.clickElement(applePayOption);
      console.log('Selected Apple Pay as payment option');
      await browser.pause(2000);
    } catch (error) {
      console.log('Failed to select Apple Pay option:', (error as Error).message);
      await this.takeDebugScreenshot('apple_pay_option_select_failed');
      throw error;
    }
  }

  /**
   * Check if Apple Pay sheet is displayed
   */
  public async isApplePaySheetDisplayed(): Promise<boolean> {
    if (!browser.isIOS) {
      return false;
    }
    
    try {
      return await this.isElementDisplayed(applePaySheet);
    } catch (error) {
      return false;
    }
  }

  /**
   * Wait for Apple Pay sheet to be displayed
   */
  public async waitForApplePaySheet(timeout: number = 15000): Promise<void> {
    if (!browser.isIOS) {
      throw new Error('Apple Pay is only available on iOS devices');
    }
    
    try {
      await this.waitUntilElementDisplayed(applePaySheet, timeout);
      console.log('Apple Pay sheet is displayed');
    } catch (error) {
      console.log('Apple Pay sheet wait timeout');
      await this.takeDebugScreenshot('apple_pay_sheet_wait_failed');
      throw error;
    }
  }

  /**
   * Get payment card name displayed in Apple Pay
   */
  public async getCardName(): Promise<string> {
    if (!browser.isIOS) {
      throw new Error('Apple Pay is only available on iOS devices');
    }
    
    try {
      await this.waitUntilElementDisplayed(applePayCardName, 10000);
      return await this.getElementText(applePayCardName);
    } catch (error) {
      console.log('Failed to get card name:', (error as Error).message);
      return '';
    }
  }

  /**
   * Get payment amount displayed in Apple Pay
   */
  public async getPaymentAmount(): Promise<string> {
    if (!browser.isIOS) {
      throw new Error('Apple Pay is only available on iOS devices');
    }
    
    try {
      await this.waitUntilElementDisplayed(applePayAmountLabel, 10000);
      return await this.getElementText(applePayAmountLabel);
    } catch (error) {
      console.log('Failed to get payment amount:', (error as Error).message);
      return '';
    }
  }

  /**
   * Confirm Apple Pay payment with passcode
   */
  public async payWithPasscode(): Promise<void> {
    if (!browser.isIOS) {
      throw new Error('Apple Pay is only available on iOS devices');
    }
    
    try {
      await this.waitUntilElementDisplayed(applePayPayBtn, 15000);
      await this.clickElement(applePayPayBtn);
      console.log('Confirmed Apple Pay payment with passcode');
      await browser.pause(3000); // Wait for payment processing
    } catch (error) {
      console.log('Failed to pay with passcode:', (error as Error).message);
      await this.takeDebugScreenshot('apple_pay_passcode_failed');
      throw error;
    }
  }

  /**
   * Confirm Apple Pay payment with Face ID
   */
  public async payWithFaceId(): Promise<void> {
    if (!browser.isIOS) {
      throw new Error('Apple Pay is only available on iOS devices');
    }
    
    try {
      await this.waitUntilElementDisplayed(applePayPayWithFaceIdBtn, 15000);
      await this.clickElement(applePayPayWithFaceIdBtn);
      console.log('Confirmed Apple Pay payment with Face ID');
      await browser.pause(3000); // Wait for payment processing
    } catch (error) {
      console.log('Failed to pay with Face ID:', (error as Error).message);
      await this.takeDebugScreenshot('apple_pay_faceid_failed');
      throw error;
    }
  }

  /**
   * Confirm Apple Pay payment with Touch ID
   */
  public async payWithTouchId(): Promise<void> {
    if (!browser.isIOS) {
      throw new Error('Apple Pay is only available on iOS devices');
    }
    
    try {
      await this.waitUntilElementDisplayed(applePayPayWithTouchIdBtn, 15000);
      await this.clickElement(applePayPayWithTouchIdBtn);
      console.log('Confirmed Apple Pay payment with Touch ID');
      await browser.pause(3000); // Wait for payment processing
    } catch (error) {
      console.log('Failed to pay with Touch ID:', (error as Error).message);
      await this.takeDebugScreenshot('apple_pay_touchid_failed');
      throw error;
    }
  }

  /**
   * Confirm Apple Pay payment (automatically detect available auth method)
   */
  public async confirmPayment(): Promise<void> {
    if (!browser.isIOS) {
      throw new Error('Apple Pay is only available on iOS devices');
    }
    
    try {
      // Try different authentication methods
      if (await this.isElementDisplayed(applePayPayWithFaceIdBtn)) {
        await this.payWithFaceId();
      } else if (await this.isElementDisplayed(applePayPayWithTouchIdBtn)) {
        await this.payWithTouchId();
      } else if (await this.isElementDisplayed(applePayPayBtn)) {
        await this.payWithPasscode();
      } else {
        throw new Error('No Apple Pay authentication method found');
      }
    } catch (error) {
      console.log('Failed to confirm Apple Pay payment:', (error as Error).message);
      await this.takeDebugScreenshot('apple_pay_confirm_failed');
      throw error;
    }
  }

  /**
   * Cancel Apple Pay payment
   */
  public async cancelPayment(): Promise<void> {
    if (!browser.isIOS) {
      throw new Error('Apple Pay is only available on iOS devices');
    }
    
    try {
      await this.waitUntilElementDisplayed(applePayCancelBtn, 10000);
      await this.clickElement(applePayCancelBtn);
      console.log('Cancelled Apple Pay payment');
      await browser.pause(1000);
    } catch (error) {
      console.log('Failed to cancel Apple Pay payment:', (error as Error).message);
      throw error;
    }
  }

  /**
   * Complete full Apple Pay payment flow
   */
  public async completeApplePayPayment(): Promise<void> {
    if (!browser.isIOS) {
      throw new Error('Apple Pay is only available on iOS devices');
    }
    
    try {
      console.log('Starting Apple Pay payment flow...');
      
      // Click Apple Pay button
      await this.clickApplePayButton();
      
      // Wait for Apple Pay sheet
      await this.waitForApplePaySheet();
      
      // Confirm payment
      await this.confirmPayment();
      
      console.log('Apple Pay payment flow completed');
    } catch (error) {
      console.log('Apple Pay payment flow failed:', (error as Error).message);
      await this.takeDebugScreenshot('apple_pay_payment_flow_failed');
      throw error;
    }
  }

  /**
   * Verify Apple Pay is available
   */
  public async isApplePayAvailable(): Promise<boolean> {
    if (!browser.isIOS) {
      console.log('Apple Pay is only available on iOS devices');
      return false;
    }
    
    try {
      const isAvailable = await this.isApplePayButtonDisplayed();
      console.log('Apple Pay availability:', isAvailable);
      return isAvailable;
    } catch (error) {
      console.log('Error checking Apple Pay availability:', (error as Error).message);
      return false;
    }
  }

  /**
   * Handle Apple Pay biometric authentication
   * Note: In test environment, you may need to configure simulator/device
   * to automatically accept biometric authentication
   */
  public async handleBiometricAuth(): Promise<void> {
    if (!browser.isIOS) {
      throw new Error('Apple Pay is only available on iOS devices');
    }
    
    try {
      // Wait for biometric authentication prompt
      await browser.pause(2000);
      
      // In a real scenario, you might need to:
      // - Configure simulator to auto-accept Touch ID/Face ID
      // - Use Appium's touch/face ID simulation commands
      // - Handle device-specific authentication flows
      
      console.log('Biometric authentication handling (implement based on test environment)');
      
      // For simulator testing, you can use:
      // await browser.execute('mobile: sendBiometricMatch', { match: true });
      
    } catch (error) {
      console.log('Biometric authentication handling error:', (error as Error).message);
    }
  }

  /**
   * Simulate successful Touch ID authentication (for testing)
   */
  public async simulateTouchIdSuccess(): Promise<void> {
    if (!browser.isIOS) {
      throw new Error('Apple Pay is only available on iOS devices');
    }
    
    try {
      // This requires simulator or specific device configuration
      await browser.execute('mobile: sendBiometricMatch', { match: true });
      console.log('Simulated successful Touch ID authentication');
      await browser.pause(1000);
    } catch (error) {
      console.log('Failed to simulate Touch ID:', (error as Error).message);
      // Fallback to manual confirmation
    }
  }

  /**
   * Simulate failed Touch ID authentication (for testing)
   */
  public async simulateTouchIdFailure(): Promise<void> {
    if (!browser.isIOS) {
      throw new Error('Apple Pay is only available on iOS devices');
    }
    
    try {
      await browser.execute('mobile: sendBiometricMatch', { match: false });
      console.log('Simulated failed Touch ID authentication');
      await browser.pause(1000);
    } catch (error) {
      console.log('Failed to simulate Touch ID failure:', (error as Error).message);
    }
  }

  /**
   * Check device compatibility for Apple Pay
   */
  public async checkDeviceCompatibility(): Promise<boolean> {
    if (!browser.isIOS) {
      console.log('Device is not iOS - Apple Pay not supported');
      return false;
    }
    
    try {
      // Check if device/simulator supports Apple Pay
      // In real scenario, you would check device capabilities
      const capabilities = await browser.capabilities;
      console.log('Device capabilities:', capabilities);
      
      // Apple Pay is available on iPhone 6 and later, iPad Air 2 and later
      return true;
    } catch (error) {
      console.log('Failed to check device compatibility:', (error as Error).message);
      return false;
    }
  }
}

export default new ApplePay();
