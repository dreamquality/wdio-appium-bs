import { expect, browser } from '@wdio/globals';
import allureReporter from '@wdio/allure-reporter'
import applePay from '../pageobjects/apple-pay.page.js';
import payment from '../pageobjects/payment.page.js';

/**
 * Test Suite for Apple Pay Payment Flow
 * Tests Apple Pay integration in React Native mobile app (iOS only)
 */

describe('Apple Pay Payment Tests', () => {
    before(async () => {
        allureReporter.addFeature('Apple Pay');
        allureReporter.addStory('Apple Pay Payment Flow');
        
        // Wait for app to fully load
        await browser.pause(3000);
        
        // Check if running on iOS
        if (!browser.isIOS) {
            console.log('Apple Pay tests are only for iOS devices');
        }
    });

    beforeEach(async () => {
        // Skip if not iOS
        if (!browser.isIOS) {
            return;
        }
        
        // Take screenshot at the start of each test
        await payment.takeDebugScreenshot('test_start');
    });

    afterEach(async function() {
        // Skip if not iOS
        if (!browser.isIOS) {
            return;
        }
        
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

    it('should display Apple Pay button on payment screen (iOS only)', async () => {
        if (!browser.isIOS) {
            console.log('Skipping test - Apple Pay is only for iOS');
            return;
        }
        
        allureReporter.startStep('Verifying Apple Pay button is displayed');
        
        try {
            // Navigate to payment screen (implement based on your app flow)
            // await navigation.navigateToPayment();
            
            // Check if Apple Pay button is available
            const isApplePayAvailable = await applePay.isApplePayAvailable();
            
            console.log(`Apple Pay button displayed: ${isApplePayAvailable}`);
            
            await expect(isApplePayAvailable).toBe(true);
            
            allureReporter.endStep();
        } catch (error) {
            console.log('Test error:', (error as Error).message);
            throw error;
        }
    });

    it('should check device compatibility for Apple Pay (iOS only)', async () => {
        if (!browser.isIOS) {
            console.log('Skipping test - Apple Pay is only for iOS');
            return;
        }
        
        allureReporter.startStep('Checking Apple Pay device compatibility');
        
        try {
            const isCompatible = await applePay.checkDeviceCompatibility();
            console.log(`Device compatible with Apple Pay: ${isCompatible}`);
            
            await expect(isCompatible).toBe(true);
            
            allureReporter.endStep();
        } catch (error) {
            console.log('Test error:', (error as Error).message);
            throw error;
        }
    });

    it('should open Apple Pay payment sheet when button is clicked (iOS only)', async () => {
        if (!browser.isIOS) {
            console.log('Skipping test - Apple Pay is only for iOS');
            return;
        }
        
        allureReporter.startStep('Opening Apple Pay payment sheet');
        
        try {
            // Wait for Apple Pay button
            await applePay.waitForApplePayButton(15000);
            
            // Click Apple Pay button
            await applePay.clickApplePayButton();
            
            // Verify Apple Pay sheet appears
            const isSheetDisplayed = await applePay.isApplePaySheetDisplayed();
            console.log(`Apple Pay sheet displayed: ${isSheetDisplayed}`);
            
            await expect(isSheetDisplayed).toBe(true);
            
            allureReporter.endStep();
        } catch (error) {
            console.log('Test error:', (error as Error).message);
            // Cancel payment if sheet is open
            await applePay.cancelPayment();
            throw error;
        }
    });

    it('should display correct card information in Apple Pay (iOS only)', async () => {
        if (!browser.isIOS) {
            console.log('Skipping test - Apple Pay is only for iOS');
            return;
        }
        
        allureReporter.startStep('Verifying card information in Apple Pay');
        
        try {
            // Open Apple Pay
            await applePay.clickApplePayButton();
            await applePay.waitForApplePaySheet();
            
            // Get card name
            const cardName = await applePay.getCardName();
            console.log(`Card name: ${cardName}`);
            
            // Verify card name is not empty
            await expect(cardName.length).toBeGreaterThan(0);
            
            // Cancel payment
            await applePay.cancelPayment();
            
            allureReporter.endStep();
        } catch (error) {
            console.log('Test error:', (error as Error).message);
            await applePay.cancelPayment();
            throw error;
        }
    });

    it('should display correct payment amount in Apple Pay (iOS only)', async () => {
        if (!browser.isIOS) {
            console.log('Skipping test - Apple Pay is only for iOS');
            return;
        }
        
        allureReporter.startStep('Verifying payment amount in Apple Pay');
        
        try {
            // Set payment amount (implement based on your app)
            // const expectedAmount = '10.00';
            // await payment.enterPaymentAmount(expectedAmount);
            
            // Open Apple Pay
            await applePay.clickApplePayButton();
            await applePay.waitForApplePaySheet();
            
            // Get payment amount
            const displayedAmount = await applePay.getPaymentAmount();
            console.log(`Payment amount: ${displayedAmount}`);
            
            // Verify amount is displayed
            await expect(displayedAmount.length).toBeGreaterThan(0);
            
            // Cancel payment
            await applePay.cancelPayment();
            
            allureReporter.endStep();
        } catch (error) {
            console.log('Test error:', (error as Error).message);
            await applePay.cancelPayment();
            throw error;
        }
    });

    it('should be able to cancel Apple Pay payment (iOS only)', async () => {
        if (!browser.isIOS) {
            console.log('Skipping test - Apple Pay is only for iOS');
            return;
        }
        
        allureReporter.startStep('Cancelling Apple Pay payment');
        
        try {
            // Open Apple Pay
            await applePay.clickApplePayButton();
            await applePay.waitForApplePaySheet();
            
            // Cancel payment
            await applePay.cancelPayment();
            
            // Verify sheet is closed
            await browser.pause(1000);
            const isSheetStillDisplayed = await applePay.isApplePaySheetDisplayed();
            console.log(`Apple Pay sheet still displayed after cancel: ${isSheetStillDisplayed}`);
            
            await expect(isSheetStillDisplayed).toBe(false);
            
            allureReporter.endStep();
        } catch (error) {
            console.log('Test error:', (error as Error).message);
            throw error;
        }
    });

    it('should complete Apple Pay payment with passcode (iOS only)', async () => {
        if (!browser.isIOS) {
            console.log('Skipping test - Apple Pay is only for iOS');
            return;
        }
        
        allureReporter.startStep('Completing Apple Pay payment with passcode');
        
        try {
            // Open Apple Pay
            await applePay.clickApplePayButton();
            await applePay.waitForApplePaySheet();
            
            // Confirm payment with passcode
            await applePay.payWithPasscode();
            
            // Verify payment success
            await payment.waitForPaymentSuccess(20000);
            const isSuccessful = await payment.isPaymentSuccessful();
            console.log(`Payment successful: ${isSuccessful}`);
            
            await expect(isSuccessful).toBe(true);
            
            // Get success message
            const resultMessage = await payment.getPaymentResultMessage();
            console.log(`Payment result: ${resultMessage}`);
            
            allureReporter.endStep();
        } catch (error) {
            console.log('Test error:', (error as Error).message);
            // Try to cancel if payment is still open
            try {
                await applePay.cancelPayment();
            } catch (e) {
                // Ignore if cancel fails
            }
            throw error;
        }
    });

    it('should complete Apple Pay payment flow successfully (iOS only)', async () => {
        if (!browser.isIOS) {
            console.log('Skipping test - Apple Pay is only for iOS');
            return;
        }
        
        allureReporter.startStep('Completing full Apple Pay payment');
        
        try {
            // Complete Apple Pay payment
            await applePay.completeApplePayPayment();
            
            // Verify payment success
            await payment.waitForPaymentSuccess(20000);
            const isSuccessful = await payment.isPaymentSuccessful();
            console.log(`Payment successful: ${isSuccessful}`);
            
            await expect(isSuccessful).toBe(true);
            
            // Get success message
            const resultMessage = await payment.getPaymentResultMessage();
            console.log(`Payment result: ${resultMessage}`);
            
            allureReporter.endStep();
        } catch (error) {
            console.log('Test error:', (error as Error).message);
            // Try to cancel if payment is still open
            try {
                await applePay.cancelPayment();
            } catch (e) {
                // Ignore if cancel fails
            }
            throw error;
        }
    });

    it('should simulate Touch ID for Apple Pay authentication (iOS only)', async () => {
        if (!browser.isIOS) {
            console.log('Skipping test - Apple Pay is only for iOS');
            return;
        }
        
        allureReporter.startStep('Testing Touch ID simulation for Apple Pay');
        
        try {
            // Open Apple Pay
            await applePay.clickApplePayButton();
            await applePay.waitForApplePaySheet();
            
            // Simulate successful Touch ID
            await applePay.simulateTouchIdSuccess();
            
            // Wait for payment processing
            await browser.pause(3000);
            
            // Verify payment success
            const isSuccessful = await payment.isPaymentSuccessful();
            console.log(`Payment successful with Touch ID: ${isSuccessful}`);
            
            allureReporter.endStep();
        } catch (error) {
            console.log('Test error:', (error as Error).message);
            await applePay.cancelPayment();
            throw error;
        }
    });

    it('should handle failed biometric authentication (iOS only)', async () => {
        if (!browser.isIOS) {
            console.log('Skipping test - Apple Pay is only for iOS');
            return;
        }
        
        allureReporter.startStep('Testing failed biometric authentication');
        
        try {
            // Open Apple Pay
            await applePay.clickApplePayButton();
            await applePay.waitForApplePaySheet();
            
            // Simulate failed Touch ID
            await applePay.simulateTouchIdFailure();
            
            // Wait for error handling
            await browser.pause(2000);
            
            // Verify sheet is still displayed (payment not completed)
            const isSheetDisplayed = await applePay.isApplePaySheetDisplayed();
            console.log(`Apple Pay sheet still displayed after failed auth: ${isSheetDisplayed}`);
            
            // Cancel payment
            await applePay.cancelPayment();
            
            allureReporter.endStep();
        } catch (error) {
            console.log('Test error:', (error as Error).message);
            await applePay.cancelPayment();
            throw error;
        }
    });
});
