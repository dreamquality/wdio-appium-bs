import { browser } from '@wdio/globals'
import Page from './page.js';

/**
 * Page Object for Google Pay payment flow
 * Handles Google Pay specific elements and interactions
 */

// Android Google Pay selectors
const googlePayBtn = "//android.widget.Button[@text='Google Pay' or @content-desc='Google Pay' or contains(@text, 'GPay')]";
const googlePayOption = "//android.widget.TextView[@text='Google Pay' or @content-desc='Google Pay']";
const googlePaySheet = "//android.widget.FrameLayout[contains(@resource-id, 'google_pay') or contains(@resource-id, 'bottom_sheet')]";
const googlePayCardSelector = "//android.widget.RadioButton[contains(@resource-id, 'payment_method')]";
const googlePayContinueBtn = "//android.widget.Button[@text='Continue' or @resource-id='continue_button']";
const googlePayConfirmBtn = "//android.widget.Button[@text='Pay' or @text='Confirm' or @resource-id='buy_button']";
const googlePayCancelBtn = "//android.widget.Button[@text='Cancel' or @resource-id='cancel_button']";

// iOS Google Pay selectors (Google Pay also works on iOS via web view)
const googlePayBtnIos = "~Google Pay";
const googlePayOptionIos = "~Google Pay";
const googlePaySheetIos = "~Google Pay Bottom Sheet";
const googlePayCardSelectorIos = "~Payment Method";
const googlePayContinueBtnIos = "~Continue";
const googlePayConfirmBtnIos = "~Pay";
const googlePayCancelBtnIos = "~Cancel";

class GooglePay extends Page {

  /**
   * Check if Google Pay button is displayed
   */
  public async isGooglePayButtonDisplayed(): Promise<boolean> {
    return browser.isAndroid ? 
      await this.isElementDisplayed(googlePayBtn) :
      await this.isElementDisplayed(googlePayBtnIos);
  }

  /**
   * Wait for Google Pay button to be displayed
   */
  public async waitForGooglePayButton(timeout: number = 15000): Promise<void> {
    try {
      if (browser.isAndroid) {
        await this.waitUntilElementDisplayed(googlePayBtn, timeout);
      } else {
        await this.waitUntilElementDisplayed(googlePayBtnIos, timeout);
      }
      console.log('Google Pay button is displayed');
    } catch (error) {
      console.log('Google Pay button wait timeout');
      await this.takeDebugScreenshot('google_pay_button_wait_failed');
      throw error;
    }
  }

  /**
   * Click Google Pay button to initiate payment
   */
  public async clickGooglePayButton(): Promise<void> {
    try {
      if (browser.isAndroid) {
        await this.clickElement(googlePayBtn);
      } else {
        await this.clickElement(googlePayBtnIos);
      }
      console.log('Clicked Google Pay button');
      await browser.pause(2000); // Wait for Google Pay sheet to load
    } catch (error) {
      console.log('Failed to click Google Pay button:', (error as Error).message);
      await this.takeDebugScreenshot('google_pay_button_click_failed');
      throw error;
    }
  }

  /**
   * Select Google Pay as payment option from list
   */
  public async selectGooglePayOption(): Promise<void> {
    try {
      if (browser.isAndroid) {
        await this.waitUntilElementDisplayed(googlePayOption, 10000);
        await this.clickElement(googlePayOption);
      } else {
        await this.waitUntilElementDisplayed(googlePayOptionIos, 10000);
        await this.clickElement(googlePayOptionIos);
      }
      console.log('Selected Google Pay as payment option');
      await browser.pause(2000);
    } catch (error) {
      console.log('Failed to select Google Pay option:', (error as Error).message);
      await this.takeDebugScreenshot('google_pay_option_select_failed');
      throw error;
    }
  }

  /**
   * Check if Google Pay bottom sheet is displayed
   */
  public async isGooglePaySheetDisplayed(): Promise<boolean> {
    try {
      return browser.isAndroid ? 
        await this.isElementDisplayed(googlePaySheet) :
        await this.isElementDisplayed(googlePaySheetIos);
    } catch (error) {
      return false;
    }
  }

  /**
   * Wait for Google Pay sheet to be displayed
   */
  public async waitForGooglePaySheet(timeout: number = 15000): Promise<void> {
    try {
      if (browser.isAndroid) {
        await this.waitUntilElementDisplayed(googlePaySheet, timeout);
      } else {
        await this.waitUntilElementDisplayed(googlePaySheetIos, timeout);
      }
      console.log('Google Pay sheet is displayed');
    } catch (error) {
      console.log('Google Pay sheet wait timeout');
      await this.takeDebugScreenshot('google_pay_sheet_wait_failed');
      throw error;
    }
  }

  /**
   * Select payment card in Google Pay
   */
  public async selectPaymentCard(index: number = 0): Promise<void> {
    try {
      if (browser.isAndroid) {
        await this.waitUntilElementByIndexDisplayed(googlePayCardSelector, index, 10000);
        await this.clickElementByIndex(googlePayCardSelector, index);
      } else {
        await this.waitUntilElementByIndexDisplayed(googlePayCardSelectorIos, index, 10000);
        await this.clickElementByIndex(googlePayCardSelectorIos, index);
      }
      console.log(`Selected payment card at index ${index}`);
      await browser.pause(1000);
    } catch (error) {
      console.log('Failed to select payment card:', (error as Error).message);
      // Card might be pre-selected, continue
    }
  }

  /**
   * Click Continue button on Google Pay sheet
   */
  public async clickContinueButton(): Promise<void> {
    try {
      if (browser.isAndroid) {
        await this.waitUntilElementDisplayed(googlePayContinueBtn, 10000);
        await this.clickElement(googlePayContinueBtn);
      } else {
        await this.waitUntilElementDisplayed(googlePayContinueBtnIos, 10000);
        await this.clickElement(googlePayContinueBtnIos);
      }
      console.log('Clicked Continue button');
      await browser.pause(2000);
    } catch (error) {
      console.log('Continue button not found or click failed:', (error as Error).message);
      // Continue button might not be present in all flows
    }
  }

  /**
   * Confirm Google Pay payment
   */
  public async confirmPayment(): Promise<void> {
    try {
      if (browser.isAndroid) {
        await this.waitUntilElementDisplayed(googlePayConfirmBtn, 15000);
        await this.clickElement(googlePayConfirmBtn);
      } else {
        await this.waitUntilElementDisplayed(googlePayConfirmBtnIos, 15000);
        await this.clickElement(googlePayConfirmBtnIos);
      }
      console.log('Confirmed Google Pay payment');
      await browser.pause(3000); // Wait for payment processing
    } catch (error) {
      console.log('Failed to confirm Google Pay payment:', (error as Error).message);
      await this.takeDebugScreenshot('google_pay_confirm_failed');
      throw error;
    }
  }

  /**
   * Cancel Google Pay payment
   */
  public async cancelPayment(): Promise<void> {
    try {
      if (browser.isAndroid) {
        await this.waitUntilElementDisplayed(googlePayCancelBtn, 10000);
        await this.clickElement(googlePayCancelBtn);
      } else {
        await this.waitUntilElementDisplayed(googlePayCancelBtnIos, 10000);
        await this.clickElement(googlePayCancelBtnIos);
      }
      console.log('Cancelled Google Pay payment');
      await browser.pause(1000);
    } catch (error) {
      console.log('Failed to cancel Google Pay payment:', (error as Error).message);
      // Try Android back button as fallback
      if (browser.isAndroid) {
        await this.clickAndroidBackBtn();
      }
    }
  }

  /**
   * Complete full Google Pay payment flow
   * @param cardIndex - Index of card to select (default: 0)
   */
  public async completeGooglePayPayment(cardIndex: number = 0): Promise<void> {
    try {
      console.log('Starting Google Pay payment flow...');
      
      // Click Google Pay button
      await this.clickGooglePayButton();
      
      // Wait for Google Pay sheet
      await this.waitForGooglePaySheet();
      
      // Select payment card
      await this.selectPaymentCard(cardIndex);
      
      // Click Continue if present
      await this.clickContinueButton();
      
      // Confirm payment
      await this.confirmPayment();
      
      console.log('Google Pay payment flow completed');
    } catch (error) {
      console.log('Google Pay payment flow failed:', (error as Error).message);
      await this.takeDebugScreenshot('google_pay_payment_flow_failed');
      throw error;
    }
  }

  /**
   * Verify Google Pay is available
   */
  public async isGooglePayAvailable(): Promise<boolean> {
    try {
      const isAvailable = await this.isGooglePayButtonDisplayed();
      console.log('Google Pay availability:', isAvailable);
      return isAvailable;
    } catch (error) {
      console.log('Error checking Google Pay availability:', (error as Error).message);
      return false;
    }
  }

  /**
   * Handle Google Pay authentication (biometric, PIN, etc.)
   */
  public async handleGooglePayAuth(): Promise<void> {
    try {
      // Wait for any authentication prompts
      await browser.pause(2000);
      
      // In a real scenario, you might need to handle:
      // - Biometric authentication
      // - PIN entry
      // - Password confirmation
      // This is environment-specific and may require special handling
      
      console.log('Google Pay authentication handling (implement based on test environment)');
    } catch (error) {
      console.log('Google Pay authentication handling error:', (error as Error).message);
    }
  }

  /**
   * Get number of available payment cards
   */
  public async getPaymentCardsCount(): Promise<number> {
    try {
      const selector = browser.isAndroid ? googlePayCardSelector : googlePayCardSelectorIos;
      return await this.getListSize(selector);
    } catch (error) {
      console.log('Failed to get payment cards count:', (error as Error).message);
      return 0;
    }
  }

  /**
   * Switch to Google Pay webview context (if applicable)
   */
  public async switchToGooglePayContext(): Promise<void> {
    try {
      const contexts = await browser.getContexts();
      console.log('Available contexts:', contexts);
      
      // Look for Google Pay webview context
      const gpayContext = contexts.find(ctx => {
        const ctxStr = typeof ctx === 'string' ? ctx : String(ctx);
        return ctxStr.includes('WEBVIEW') && 
          (ctxStr.includes('google') || ctxStr.includes('pay'));
      });
      
      if (gpayContext) {
        await browser.switchContext(gpayContext);
        console.log('Switched to Google Pay context:', gpayContext);
      }
    } catch (error) {
      console.log('Failed to switch to Google Pay context:', (error as Error).message);
      // Continue with native context
    }
  }

  /**
   * Switch back to native app context
   */
  public async switchToNativeContext(): Promise<void> {
    try {
      await browser.switchContext('NATIVE_APP');
      console.log('Switched back to NATIVE_APP context');
    } catch (error) {
      console.log('Failed to switch to native context:', (error as Error).message);
    }
  }
}

export default new GooglePay();
