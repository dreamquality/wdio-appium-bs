import { browser } from '@wdio/globals'
import Page from './page.js';

/**
 * Page Object for Google SSO authentication flow
 * Handles login through Google Single Sign-On
 */

// Android selectors
const googleSignInBtn = "//android.widget.Button[@content-desc='Sign in with Google' or @text='Sign in with Google']";
const googleAccountEmail = "//android.widget.EditText[@resource-id='identifierId']";
const googleAccountPassword = "//android.widget.EditText[@name='password' or @resource-id='password']";
const googleNextBtn = "//android.widget.Button[@text='Next' or @content-desc='Next']";
const googleContinueBtn = "//android.widget.Button[@text='Continue' or @content-desc='Continue']";
const googleAllowBtn = "//android.widget.Button[@text='Allow' or @content-desc='Allow']";

// iOS selectors
const googleSignInBtnIos = "~Sign in with Google";
const googleAccountEmailIos = "~Email or phone";
const googleAccountPasswordIos = "~Enter your password";
const googleNextBtnIos = "~Next";
const googleContinueBtnIos = "~Continue";
const googleAllowBtnIos = "~Allow";

class GoogleSSO extends Page {

  /**
   * Check if Google Sign In button is displayed
   */
  public async isGoogleSignInButtonDisplayed(): Promise<boolean> {
    return browser.isAndroid ? 
      await this.isElementDisplayed(googleSignInBtn) :
      await this.isElementDisplayed(googleSignInBtnIos);
  }

  /**
   * Wait for Google Sign In button to be displayed
   */
  public async waitForGoogleSignInButton(timeout: number = 15000): Promise<void> {
    try {
      if (browser.isAndroid) {
        await this.waitUntilElementDisplayed(googleSignInBtn, timeout);
      } else {
        await this.waitUntilElementDisplayed(googleSignInBtnIos, timeout);
      }
    } catch (error) {
      console.log('Google Sign In button wait timeout');
      await this.takeDebugScreenshot('google_signin_button_wait_failed');
      throw error;
    }
  }

  /**
   * Click Google Sign In button
   */
  public async clickGoogleSignInButton(): Promise<void> {
    try {
      if (browser.isAndroid) {
        await this.clickElement(googleSignInBtn);
      } else {
        await this.clickElement(googleSignInBtnIos);
      }
      // Wait for Google login page to load
      await browser.pause(2000);
    } catch (error) {
      console.log('Failed to click Google Sign In button:', (error as Error).message);
      await this.takeDebugScreenshot('google_signin_click_failed');
      throw error;
    }
  }

  /**
   * Enter Google account email
   */
  public async enterGoogleEmail(email: string): Promise<void> {
    try {
      const emailField = browser.isAndroid ? googleAccountEmail : googleAccountEmailIos;
      await this.waitUntilElementDisplayed(emailField, 10000);
      await this.setElementInputValue(emailField, email);
      await browser.pause(1000);
    } catch (error) {
      console.log('Failed to enter Google email:', (error as Error).message);
      await this.takeDebugScreenshot('google_email_input_failed');
      throw error;
    }
  }

  /**
   * Enter Google account password
   */
  public async enterGooglePassword(password: string): Promise<void> {
    try {
      const passwordField = browser.isAndroid ? googleAccountPassword : googleAccountPasswordIos;
      await this.waitUntilElementDisplayed(passwordField, 10000);
      await this.setElementInputValue(passwordField, password);
      await browser.pause(1000);
    } catch (error) {
      console.log('Failed to enter Google password:', (error as Error).message);
      await this.takeDebugScreenshot('google_password_input_failed');
      throw error;
    }
  }

  /**
   * Click Next button on Google login page
   */
  public async clickNextButton(): Promise<void> {
    try {
      const nextBtn = browser.isAndroid ? googleNextBtn : googleNextBtnIos;
      await this.waitUntilElementDisplayed(nextBtn, 10000);
      await this.clickElement(nextBtn);
      await browser.pause(2000);
    } catch (error) {
      console.log('Failed to click Next button:', (error as Error).message);
      await this.takeDebugScreenshot('google_next_button_failed');
      throw error;
    }
  }

  /**
   * Click Continue button
   */
  public async clickContinueButton(): Promise<void> {
    try {
      const continueBtn = browser.isAndroid ? googleContinueBtn : googleContinueBtnIos;
      await this.waitUntilElementDisplayed(continueBtn, 10000);
      await this.clickElement(continueBtn);
      await browser.pause(2000);
    } catch (error) {
      console.log('Continue button not found or click failed:', (error as Error).message);
      // Continue button might not appear in all flows, so we don't throw
    }
  }

  /**
   * Click Allow/Permissions button
   */
  public async clickAllowButton(): Promise<void> {
    try {
      const allowBtn = browser.isAndroid ? googleAllowBtn : googleAllowBtnIos;
      await this.waitUntilElementDisplayed(allowBtn, 10000);
      await this.clickElement(allowBtn);
      await browser.pause(2000);
    } catch (error) {
      console.log('Allow button not found or click failed:', (error as Error).message);
      // Allow button might not appear in all flows
    }
  }

  /**
   * Complete Google SSO login flow
   * @param email - Google account email
   * @param password - Google account password
   */
  public async loginWithGoogle(email: string, password: string): Promise<void> {
    try {
      console.log('Starting Google SSO login flow...');
      
      // Click Google Sign In button
      await this.clickGoogleSignInButton();
      
      // Enter email
      await this.enterGoogleEmail(email);
      await this.clickNextButton();
      
      // Enter password
      await this.enterGooglePassword(password);
      await this.clickNextButton();
      
      // Handle optional Continue/Allow buttons
      await this.clickContinueButton();
      await this.clickAllowButton();
      
      // Wait for login to complete
      await browser.pause(3000);
      
      console.log('Google SSO login completed');
    } catch (error) {
      console.log('Google SSO login failed:', (error as Error).message);
      await this.takeDebugScreenshot('google_sso_login_failed');
      throw error;
    }
  }

  /**
   * Switch to Google login context (for hybrid apps)
   */
  public async switchToGoogleContext(): Promise<void> {
    try {
      const contexts = await browser.getContexts();
      console.log('Available contexts:', contexts);
      
      // Look for Google-related webview context
      const googleContext = contexts.find(ctx => {
        const ctxStr = typeof ctx === 'string' ? ctx : String(ctx);
        return ctxStr.includes('WEBVIEW') && 
          (ctxStr.includes('google') || ctxStr.includes('accounts'));
      });
      
      if (googleContext) {
        await browser.switchContext(googleContext);
        console.log('Switched to Google context:', googleContext);
      }
    } catch (error) {
      console.log('Failed to switch to Google context:', (error as Error).message);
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

  /**
   * Check if user is already logged in with Google
   */
  public async isLoggedIn(): Promise<boolean> {
    // This should be implemented based on your app's behavior
    // For example, check if user profile/home screen is displayed
    return !(await this.isGoogleSignInButtonDisplayed());
  }

  /**
   * Logout from Google account
   */
  public async logout(): Promise<void> {
    // This should be implemented based on your app's logout flow
    console.log('Logout functionality should be implemented based on app requirements');
  }
}

export default new GoogleSSO();
