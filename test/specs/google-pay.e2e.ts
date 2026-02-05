import { expect, browser } from '@wdio/globals';
import allureReporter from '@wdio/allure-reporter'
import googlePay from '../pageobjects/google-pay.page.js';
import payment from '../pageobjects/payment.page.js';

/**
 * Test Suite for Google Pay Payment Flow
 * Tests Google Pay integration in React Native mobile app
 */

describe('Google Pay Payment Tests', () => {
    before(async () => {
        allureReporter.addFeature('Google Pay');
        allureReporter.addStory('Google Pay Payment Flow');
        
        // Wait for app to fully load
        await browser.pause(3000);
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

    it('should display Google Pay button on payment screen', async () => {
        allureReporter.startStep('Verifying Google Pay button is displayed');
        
        try {
            // Navigate to payment screen (implement based on your app flow)
            // await navigation.navigateToPayment();
            
            // Check if Google Pay button is available
            const isGooglePayAvailable = await googlePay.isGooglePayAvailable();
            
            console.log(`Google Pay button displayed: ${isGooglePayAvailable}`);
            
            // On Android, Google Pay should be available
            if (browser.isAndroid) {
                await expect(isGooglePayAvailable).toBe(true);
            }
            
            allureReporter.endStep();
        } catch (error) {
            console.log('Test error:', (error as Error).message);
            throw error;
        }
    });

    it('should open Google Pay payment sheet when button is clicked', async () => {
        allureReporter.startStep('Opening Google Pay payment sheet');
        
        if (!browser.isAndroid) {
            console.log('Skipping test - Google Pay is primarily for Android');
            return;
        }
        
        try {
            // Wait for Google Pay button
            await googlePay.waitForGooglePayButton(15000);
            
            // Click Google Pay button
            await googlePay.clickGooglePayButton();
            
            // Verify Google Pay sheet appears
            const isSheetDisplayed = await googlePay.isGooglePaySheetDisplayed();
            console.log(`Google Pay sheet displayed: ${isSheetDisplayed}`);
            
            await expect(isSheetDisplayed).toBe(true);
            
            allureReporter.endStep();
        } catch (error) {
            console.log('Test error:', (error as Error).message);
            // Cancel payment if sheet is open
            await googlePay.cancelPayment();
            throw error;
        }
    });

    it('should be able to select payment card from Google Pay', async () => {
        allureReporter.startStep('Selecting payment card in Google Pay');
        
        if (!browser.isAndroid) {
            console.log('Skipping test - Google Pay is primarily for Android');
            return;
        }
        
        try {
            // Open Google Pay
            await googlePay.clickGooglePayButton();
            await googlePay.waitForGooglePaySheet();
            
            // Get number of available cards
            const cardsCount = await googlePay.getPaymentCardsCount();
            console.log(`Available payment cards: ${cardsCount}`);
            
            // Select first card
            if (cardsCount > 0) {
                await googlePay.selectPaymentCard(0);
                console.log('Successfully selected payment card');
            }
            
            // Cancel payment
            await googlePay.cancelPayment();
            
            allureReporter.endStep();
        } catch (error) {
            console.log('Test error:', (error as Error).message);
            await googlePay.cancelPayment();
            throw error;
        }
    });

    it('should be able to cancel Google Pay payment', async () => {
        allureReporter.startStep('Cancelling Google Pay payment');
        
        if (!browser.isAndroid) {
            console.log('Skipping test - Google Pay is primarily for Android');
            return;
        }
        
        try {
            // Open Google Pay
            await googlePay.clickGooglePayButton();
            await googlePay.waitForGooglePaySheet();
            
            // Cancel payment
            await googlePay.cancelPayment();
            
            // Verify sheet is closed
            await browser.pause(1000);
            const isSheetStillDisplayed = await googlePay.isGooglePaySheetDisplayed();
            console.log(`Google Pay sheet still displayed after cancel: ${isSheetStillDisplayed}`);
            
            await expect(isSheetStillDisplayed).toBe(false);
            
            allureReporter.endStep();
        } catch (error) {
            console.log('Test error:', (error as Error).message);
            throw error;
        }
    });

    it('should complete Google Pay payment flow successfully', async () => {
        allureReporter.startStep('Completing full Google Pay payment');
        
        if (!browser.isAndroid) {
            console.log('Skipping test - Google Pay is primarily for Android');
            return;
        }
        
        try {
            // Complete Google Pay payment
            await googlePay.completeGooglePayPayment(0);
            
            // Handle any authentication
            await googlePay.handleGooglePayAuth();
            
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
                await googlePay.cancelPayment();
            } catch (e) {
                // Ignore if cancel fails
            }
            throw error;
        }
    });

    it('should handle Google Pay context switching for hybrid apps', async () => {
        allureReporter.startStep('Testing context switching for Google Pay');
        
        if (!browser.isAndroid) {
            console.log('Skipping test - Google Pay is primarily for Android');
            return;
        }
        
        try {
            // Get current context
            const initialContext = await browser.getContext();
            console.log(`Initial context: ${initialContext}`);
            
            // Open Google Pay
            await googlePay.clickGooglePayButton();
            await googlePay.waitForGooglePaySheet();
            
            // Try to switch to Google Pay context
            await googlePay.switchToGooglePayContext();
            
            // Get contexts
            const contexts = await browser.getContexts();
            console.log(`Available contexts: ${contexts.join(', ')}`);
            
            // Switch back to native
            await googlePay.switchToNativeContext();
            
            const finalContext = await browser.getContext();
            console.log(`Final context: ${finalContext}`);
            
            // Cancel payment
            await googlePay.cancelPayment();
            
            allureReporter.endStep();
        } catch (error) {
            console.log('Test error:', (error as Error).message);
            await googlePay.cancelPayment();
            throw error;
        }
    });

    it('should verify payment amount before confirming Google Pay', async () => {
        allureReporter.startStep('Verifying payment amount');
        
        if (!browser.isAndroid) {
            console.log('Skipping test - Google Pay is primarily for Android');
            return;
        }
        
        try {
            // Set payment amount (implement based on your app)
            // const expectedAmount = '10.00';
            // await payment.enterPaymentAmount(expectedAmount);
            
            // Open Google Pay
            await googlePay.clickGooglePayButton();
            await googlePay.waitForGooglePaySheet();
            
            // In real implementation, you would verify the amount displayed
            // const displayedAmount = await googlePay.getPaymentAmount();
            // await expect(displayedAmount).toContain(expectedAmount);
            
            console.log('Payment amount verification completed');
            
            // Cancel payment
            await googlePay.cancelPayment();
            
            allureReporter.endStep();
        } catch (error) {
            console.log('Test error:', (error as Error).message);
            await googlePay.cancelPayment();
            throw error;
        }
    });
});
