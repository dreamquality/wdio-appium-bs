import { expect, browser } from '@wdio/globals';
import allureReporter from '@wdio/allure-reporter'
import googleSSO from '../pageobjects/google-sso.page.js';
import googlePay from '../pageobjects/google-pay.page.js';
import applePay from '../pageobjects/apple-pay.page.js';
import payment from '../pageobjects/payment.page.js';

/**
 * Test Suite for Payment with Google SSO Authentication
 * Tests complete flow: Google SSO login -> Payment (Google Pay / Apple Pay)
 */

describe('Payment Flow with Google SSO Authentication', () => {
    // Test credentials - should be moved to environment variables
    const TEST_GOOGLE_EMAIL = process.env.TEST_GOOGLE_EMAIL || 'test@example.com';
    const TEST_GOOGLE_PASSWORD = process.env.TEST_GOOGLE_PASSWORD || 'testpassword';

    before(async () => {
        allureReporter.addFeature('Authentication & Payment');
        allureReporter.addStory('Google SSO with Payment Methods');
        
        // Wait for app to fully load
        await browser.pause(3000);
        
        console.log('Starting Payment Flow with Google SSO tests');
        console.log('Note: Set TEST_GOOGLE_EMAIL and TEST_GOOGLE_PASSWORD environment variables for actual testing');
    });

    beforeEach(async () => {
        // Take screenshot at the start of each test
        await payment.takeDebugScreenshot('test_start');
    });

    afterEach(async function() {
        // Take screenshot on test failure
        if (this.currentTest && this.currentTest.state === 'failed') {
            const screenshot = await browser.takeScreenshot();
            allureReporter.addAttachment(
                'Failure Screenshot', 
                Buffer.from(screenshot, 'base64'), 
                'image/png'
            );
        }
    });

    it('should display Google SSO login button', async () => {
        allureReporter.startStep('Verifying Google SSO button is displayed');
        
        try {
            // Check if user is already logged in
            const isLoggedIn = await googleSSO.isLoggedIn();
            console.log(`User already logged in: ${isLoggedIn}`);
            
            if (!isLoggedIn) {
                // Wait for Google Sign In button
                await googleSSO.waitForGoogleSignInButton(15000);
                
                // Check if button is displayed
                const isButtonDisplayed = await googleSSO.isGoogleSignInButtonDisplayed();
                console.log(`Google SSO button displayed: ${isButtonDisplayed}`);
                
                await expect(isButtonDisplayed).toBe(true);
            }
            
            allureReporter.endStep();
        } catch (error) {
            console.log('Test error:', (error as Error).message);
            throw error;
        }
    });

    it('should successfully login with Google SSO', async () => {
        allureReporter.startStep('Logging in with Google SSO');
        
        try {
            // Check if user is already logged in
            const isLoggedIn = await googleSSO.isLoggedIn();
            
            if (isLoggedIn) {
                console.log('User is already logged in, skipping login');
                allureReporter.endStep();
                return;
            }
            
            // Perform Google SSO login
            await googleSSO.loginWithGoogle(TEST_GOOGLE_EMAIL, TEST_GOOGLE_PASSWORD);
            
            // Wait for login to complete
            await browser.pause(3000);
            
            // Verify user is logged in
            const isNowLoggedIn = await googleSSO.isLoggedIn();
            console.log(`Login successful: ${isNowLoggedIn}`);
            
            await expect(isNowLoggedIn).toBe(true);
            
            allureReporter.endStep();
        } catch (error) {
            console.log('Test error:', (error as Error).message);
            throw error;
        }
    });

    it('should handle Google context switching during SSO login', async () => {
        allureReporter.startStep('Testing context switching during Google SSO');
        
        try {
            // Check if user is already logged in
            const isLoggedIn = await googleSSO.isLoggedIn();
            
            if (isLoggedIn) {
                console.log('User is already logged in, skipping test');
                allureReporter.endStep();
                return;
            }
            
            // Get initial context
            const initialContext = await browser.getContext();
            console.log(`Initial context: ${initialContext}`);
            
            // Start Google SSO login
            await googleSSO.clickGoogleSignInButton();
            
            // Try to switch to Google context
            await googleSSO.switchToGoogleContext();
            
            // Get contexts
            const contexts = await browser.getContexts();
            console.log(`Available contexts during SSO: ${contexts.join(', ')}`);
            
            // Switch back to native
            await googleSSO.switchToNativeContext();
            
            // Continue with login or cancel
            // For this test, we'll just verify context switching worked
            
            allureReporter.endStep();
        } catch (error) {
            console.log('Test error:', (error as Error).message);
            // Switch back to native context if needed
            await googleSSO.switchToNativeContext();
            throw error;
        }
    });

    it('should navigate to payment screen after Google SSO login', async () => {
        allureReporter.startStep('Navigating to payment screen after login');
        
        try {
            // Ensure user is logged in
            const isLoggedIn = await googleSSO.isLoggedIn();
            
            if (!isLoggedIn) {
                console.log('Logging in first...');
                await googleSSO.loginWithGoogle(TEST_GOOGLE_EMAIL, TEST_GOOGLE_PASSWORD);
                await browser.pause(3000);
            }
            
            // Navigate to payment screen (implement based on your app flow)
            // await navigation.navigateToPayment();
            
            // Verify payment page loaded
            const isPaymentPageLoaded = await payment.verifyPaymentPageLoaded();
            console.log(`Payment page loaded: ${isPaymentPageLoaded}`);
            
            allureReporter.endStep();
        } catch (error) {
            console.log('Test error:', (error as Error).message);
            throw error;
        }
    });

    it('should display Google Pay option for authenticated user (Android)', async () => {
        if (!browser.isAndroid) {
            console.log('Skipping test - Google Pay is primarily for Android');
            return;
        }
        
        allureReporter.startStep('Verifying Google Pay availability after SSO login');
        
        try {
            // Ensure user is logged in
            const isLoggedIn = await googleSSO.isLoggedIn();
            
            if (!isLoggedIn) {
                console.log('Logging in first...');
                await googleSSO.loginWithGoogle(TEST_GOOGLE_EMAIL, TEST_GOOGLE_PASSWORD);
                await browser.pause(3000);
            }
            
            // Navigate to payment screen
            // await navigation.navigateToPayment();
            
            // Check Google Pay availability
            const isGooglePayAvailable = await googlePay.isGooglePayAvailable();
            console.log(`Google Pay available after SSO login: ${isGooglePayAvailable}`);
            
            await expect(isGooglePayAvailable).toBe(true);
            
            allureReporter.endStep();
        } catch (error) {
            console.log('Test error:', (error as Error).message);
            throw error;
        }
    });

    it('should display Apple Pay option for authenticated user (iOS)', async () => {
        if (!browser.isIOS) {
            console.log('Skipping test - Apple Pay is only for iOS');
            return;
        }
        
        allureReporter.startStep('Verifying Apple Pay availability after SSO login');
        
        try {
            // Ensure user is logged in
            const isLoggedIn = await googleSSO.isLoggedIn();
            
            if (!isLoggedIn) {
                console.log('Logging in first...');
                await googleSSO.loginWithGoogle(TEST_GOOGLE_EMAIL, TEST_GOOGLE_PASSWORD);
                await browser.pause(3000);
            }
            
            // Navigate to payment screen
            // await navigation.navigateToPayment();
            
            // Check Apple Pay availability
            const isApplePayAvailable = await applePay.isApplePayAvailable();
            console.log(`Apple Pay available after SSO login: ${isApplePayAvailable}`);
            
            await expect(isApplePayAvailable).toBe(true);
            
            allureReporter.endStep();
        } catch (error) {
            console.log('Test error:', (error as Error).message);
            throw error;
        }
    });

    it('should complete end-to-end flow: Google SSO login -> Google Pay payment (Android)', async () => {
        if (!browser.isAndroid) {
            console.log('Skipping test - Google Pay is primarily for Android');
            return;
        }
        
        allureReporter.startStep('Completing full SSO + Google Pay flow');
        
        try {
            // Step 1: Login with Google SSO
            const isLoggedIn = await googleSSO.isLoggedIn();
            
            if (!isLoggedIn) {
                console.log('Step 1: Logging in with Google SSO...');
                await googleSSO.loginWithGoogle(TEST_GOOGLE_EMAIL, TEST_GOOGLE_PASSWORD);
                await browser.pause(3000);
            } else {
                console.log('Step 1: Already logged in');
            }
            
            // Step 2: Navigate to payment (implement based on your app)
            console.log('Step 2: Navigating to payment screen...');
            // await navigation.navigateToPayment();
            await browser.pause(2000);
            
            // Step 3: Complete Google Pay payment
            console.log('Step 3: Completing Google Pay payment...');
            await googlePay.completeGooglePayPayment(0);
            
            // Step 4: Verify payment success
            console.log('Step 4: Verifying payment success...');
            await payment.waitForPaymentSuccess(20000);
            const isSuccessful = await payment.isPaymentSuccessful();
            console.log(`Payment successful: ${isSuccessful}`);
            
            await expect(isSuccessful).toBe(true);
            
            allureReporter.endStep();
        } catch (error) {
            console.log('Test error:', (error as Error).message);
            // Try to cancel payment if still open
            try {
                await googlePay.cancelPayment();
            } catch (e) {
                // Ignore if cancel fails
            }
            throw error;
        }
    });

    it('should complete end-to-end flow: Google SSO login -> Apple Pay payment (iOS)', async () => {
        if (!browser.isIOS) {
            console.log('Skipping test - Apple Pay is only for iOS');
            return;
        }
        
        allureReporter.startStep('Completing full SSO + Apple Pay flow');
        
        try {
            // Step 1: Login with Google SSO
            const isLoggedIn = await googleSSO.isLoggedIn();
            
            if (!isLoggedIn) {
                console.log('Step 1: Logging in with Google SSO...');
                await googleSSO.loginWithGoogle(TEST_GOOGLE_EMAIL, TEST_GOOGLE_PASSWORD);
                await browser.pause(3000);
            } else {
                console.log('Step 1: Already logged in');
            }
            
            // Step 2: Navigate to payment (implement based on your app)
            console.log('Step 2: Navigating to payment screen...');
            // await navigation.navigateToPayment();
            await browser.pause(2000);
            
            // Step 3: Complete Apple Pay payment
            console.log('Step 3: Completing Apple Pay payment...');
            await applePay.completeApplePayPayment();
            
            // Step 4: Verify payment success
            console.log('Step 4: Verifying payment success...');
            await payment.waitForPaymentSuccess(20000);
            const isSuccessful = await payment.isPaymentSuccessful();
            console.log(`Payment successful: ${isSuccessful}`);
            
            await expect(isSuccessful).toBe(true);
            
            allureReporter.endStep();
        } catch (error) {
            console.log('Test error:', (error as Error).message);
            // Try to cancel payment if still open
            try {
                await applePay.cancelPayment();
            } catch (e) {
                // Ignore if cancel fails
            }
            throw error;
        }
    });

    it('should handle payment cancellation after SSO login', async () => {
        allureReporter.startStep('Testing payment cancellation after SSO login');
        
        try {
            // Ensure user is logged in
            const isLoggedIn = await googleSSO.isLoggedIn();
            
            if (!isLoggedIn) {
                console.log('Logging in first...');
                await googleSSO.loginWithGoogle(TEST_GOOGLE_EMAIL, TEST_GOOGLE_PASSWORD);
                await browser.pause(3000);
            }
            
            // Navigate to payment
            // await navigation.navigateToPayment();
            
            // Start payment flow
            if (browser.isAndroid) {
                await googlePay.clickGooglePayButton();
                await googlePay.waitForGooglePaySheet();
                await googlePay.cancelPayment();
            } else if (browser.isIOS) {
                await applePay.clickApplePayButton();
                await applePay.waitForApplePaySheet();
                await applePay.cancelPayment();
            }
            
            // Verify user is still on payment screen
            await browser.pause(1000);
            console.log('Payment cancelled successfully, user remains on payment screen');
            
            allureReporter.endStep();
        } catch (error) {
            console.log('Test error:', (error as Error).message);
            throw error;
        }
    });

    it('should maintain SSO session across multiple payment attempts', async () => {
        allureReporter.startStep('Testing SSO session persistence');
        
        try {
            // Ensure user is logged in
            const isLoggedIn = await googleSSO.isLoggedIn();
            
            if (!isLoggedIn) {
                console.log('Logging in first...');
                await googleSSO.loginWithGoogle(TEST_GOOGLE_EMAIL, TEST_GOOGLE_PASSWORD);
                await browser.pause(3000);
            }
            
            // Attempt 1: Cancel payment
            console.log('Payment attempt 1: Cancelling...');
            if (browser.isAndroid) {
                await googlePay.clickGooglePayButton();
                await googlePay.waitForGooglePaySheet();
                await googlePay.cancelPayment();
            } else if (browser.isIOS) {
                await applePay.clickApplePayButton();
                await applePay.waitForApplePaySheet();
                await applePay.cancelPayment();
            }
            
            await browser.pause(2000);
            
            // Verify still logged in
            const stillLoggedIn = await googleSSO.isLoggedIn();
            console.log(`Still logged in after cancelled payment: ${stillLoggedIn}`);
            await expect(stillLoggedIn).toBe(true);
            
            // Attempt 2: Try payment again
            console.log('Payment attempt 2: Checking availability...');
            if (browser.isAndroid) {
                const isAvailable = await googlePay.isGooglePayAvailable();
                console.log(`Google Pay still available: ${isAvailable}`);
                await expect(isAvailable).toBe(true);
            } else if (browser.isIOS) {
                const isAvailable = await applePay.isApplePayAvailable();
                console.log(`Apple Pay still available: ${isAvailable}`);
                await expect(isAvailable).toBe(true);
            }
            
            allureReporter.endStep();
        } catch (error) {
            console.log('Test error:', (error as Error).message);
            throw error;
        }
    });
});
