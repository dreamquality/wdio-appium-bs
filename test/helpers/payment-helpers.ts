/**
 * Payment Helper Utilities
 * Provides utility functions for payment testing
 */

import { browser } from '@wdio/globals';

export class PaymentHelpers {
  /**
   * Format amount for display
   * @param amount - Amount to format
   * @param currency - Currency code (default: USD)
   */
  static formatAmount(amount: string | number, currency: string = 'USD'): string {
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(numAmount);
  }

  /**
   * Parse amount from string
   * @param amountString - Amount string (e.g., "$10.00", "10.00 USD")
   */
  static parseAmount(amountString: string): number {
    // Remove currency symbols and letters
    const cleaned = amountString.replace(/[^0-9.]/g, '');
    return parseFloat(cleaned);
  }

  /**
   * Generate random payment amount
   * @param min - Minimum amount
   * @param max - Maximum amount
   */
  static generateRandomAmount(min: number = 1, max: number = 100): string {
    const amount = (Math.random() * (max - min) + min).toFixed(2);
    return amount;
  }

  /**
   * Wait for network idle (no pending requests)
   * @param timeout - Timeout in milliseconds
   */
  static async waitForNetworkIdle(timeout: number = 5000): Promise<void> {
    const startTime = Date.now();
    while (Date.now() - startTime < timeout) {
      await browser.pause(500);
      // In real implementation, you would check network activity
      // This is a simplified version
    }
  }

  /**
   * Check if device has internet connection
   */
  static async hasInternetConnection(): Promise<boolean> {
    try {
      // Try to get network connection info
      const networkInfo = await browser.execute(() => {
        // This would need platform-specific implementation
        return true; // Placeholder
      });
      return networkInfo;
    } catch (error) {
      console.log('Failed to check internet connection:', (error as Error).message);
      return true; // Assume connection exists if check fails
    }
  }

  /**
   * Retry payment operation with exponential backoff
   * @param operation - Async operation to retry
   * @param maxRetries - Maximum number of retries
   */
  static async retryPaymentOperation<T>(
    operation: () => Promise<T>,
    maxRetries: number = 3
  ): Promise<T> {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await operation();
      } catch (error) {
        if (attempt === maxRetries) {
          throw error;
        }
        const delay = Math.pow(2, attempt) * 1000; // Exponential backoff
        console.log(`Retry attempt ${attempt} failed, waiting ${delay}ms before retry...`);
        await browser.pause(delay);
      }
    }
    throw new Error('Should not reach here');
  }

  /**
   * Validate payment card number (Luhn algorithm)
   * @param cardNumber - Card number to validate
   */
  static isValidCardNumber(cardNumber: string): boolean {
    // Remove spaces and dashes
    const cleaned = cardNumber.replace(/[\s-]/g, '');
    
    // Check if it's all digits
    if (!/^\d+$/.test(cleaned)) {
      return false;
    }
    
    // Luhn algorithm
    let sum = 0;
    let isEven = false;
    
    for (let i = cleaned.length - 1; i >= 0; i--) {
      let digit = parseInt(cleaned[i], 10);
      
      if (isEven) {
        digit *= 2;
        if (digit > 9) {
          digit -= 9;
        }
      }
      
      sum += digit;
      isEven = !isEven;
    }
    
    return sum % 10 === 0;
  }

  /**
   * Get payment method availability by platform
   */
  static async getAvailablePaymentMethods(): Promise<string[]> {
    const methods: string[] = [];
    
    if (browser.isAndroid) {
      methods.push('Google Pay');
      methods.push('Credit Card');
      methods.push('Debit Card');
    } else if (browser.isIOS) {
      methods.push('Apple Pay');
      methods.push('Credit Card');
      methods.push('Debit Card');
    }
    
    return methods;
  }

  /**
   * Sanitize payment data for logging (mask sensitive info)
   * @param data - Payment data object
   */
  static sanitizePaymentData(data: any): any {
    const sanitized = { ...data };
    
    // Mask card numbers
    if (sanitized.cardNumber) {
      const last4 = sanitized.cardNumber.slice(-4);
      sanitized.cardNumber = `****-****-****-${last4}`;
    }
    
    // Mask CVV
    if (sanitized.cvv) {
      sanitized.cvv = '***';
    }
    
    // Mask passwords
    if (sanitized.password) {
      sanitized.password = '********';
    }
    
    return sanitized;
  }

  /**
   * Calculate expected payment total
   * @param subtotal - Subtotal amount
   * @param tax - Tax amount or percentage
   * @param fee - Additional fees
   */
  static calculateTotal(
    subtotal: number,
    tax: number = 0,
    fee: number = 0
  ): string {
    const total = subtotal + tax + fee;
    return total.toFixed(2);
  }

  /**
   * Verify payment amount matches expected
   * @param displayed - Displayed amount string
   * @param expected - Expected amount
   * @param tolerance - Allowed difference
   */
  static verifyAmount(
    displayed: string,
    expected: string | number,
    tolerance: number = 0.01
  ): boolean {
    const displayedNum = this.parseAmount(displayed);
    const expectedNum = typeof expected === 'string' ? this.parseAmount(expected) : expected;
    
    const difference = Math.abs(displayedNum - expectedNum);
    return difference <= tolerance;
  }

  /**
   * Get test payment credentials from environment
   */
  static getTestCredentials(): {
    googleEmail: string;
    googlePassword: string;
    testCardNumber: string;
  } {
    return {
      googleEmail: process.env.TEST_GOOGLE_EMAIL || 'test@example.com',
      googlePassword: process.env.TEST_GOOGLE_PASSWORD || 'testpassword',
      testCardNumber: process.env.TEST_CARD_NUMBER || '4111111111111111',
    };
  }

  /**
   * Wait for payment processing to complete
   * @param timeout - Maximum wait time in milliseconds
   */
  static async waitForPaymentProcessing(timeout: number = 30000): Promise<void> {
    console.log('Waiting for payment processing...');
    const startTime = Date.now();
    
    while (Date.now() - startTime < timeout) {
      // Check for success or failure indicators
      // This is a simplified version - implement based on your app
      await browser.pause(1000);
      
      // In real implementation, you would check for:
      // - Payment success message
      // - Payment failure message
      // - Loading indicators
    }
  }

  /**
   * Handle payment-related alerts and permissions
   */
  static async handlePaymentAlerts(): Promise<void> {
    try {
      await browser.pause(1000);
      
      // Try to handle any alerts
      try {
        const alertText = await browser.getAlertText();
        if (alertText) {
          console.log('Alert detected:', alertText);
          
          // Accept alerts related to permissions
          if (alertText.toLowerCase().includes('permission') ||
              alertText.toLowerCase().includes('allow') ||
              alertText.toLowerCase().includes('access')) {
            await browser.acceptAlert();
            console.log('Accepted payment permission alert');
          }
        }
      } catch (e) {
        // No alert present
      }
    } catch (error) {
      console.log('No payment alerts to handle');
    }
  }

  /**
   * Take screenshot with payment data context
   * @param name - Screenshot name
   * @param context - Additional context information
   */
  static async takePaymentScreenshot(
    name: string,
    context?: any
  ): Promise<void> {
    try {
      const screenshot = await browser.takeScreenshot();
      console.log(`Screenshot taken: ${name}`);
      
      if (context) {
        const sanitized = this.sanitizePaymentData(context);
        console.log('Context:', JSON.stringify(sanitized, null, 2));
      }
    } catch (error) {
      console.log('Failed to take screenshot:', (error as Error).message);
    }
  }

  /**
   * Generate test payment data
   */
  static generateTestPaymentData(): {
    amount: string;
    currency: string;
    description: string;
    orderId: string;
  } {
    return {
      amount: this.generateRandomAmount(10, 100),
      currency: 'USD',
      description: `Test payment ${Date.now()}`,
      orderId: `ORDER-${Date.now()}`,
    };
  }

  /**
   * Verify payment methods are enabled
   * @param requiredMethods - List of required payment methods
   */
  static async verifyPaymentMethodsEnabled(
    requiredMethods: string[]
  ): Promise<boolean> {
    const available = await this.getAvailablePaymentMethods();
    
    for (const method of requiredMethods) {
      if (!available.includes(method)) {
        console.log(`Required payment method not available: ${method}`);
        return false;
      }
    }
    
    return true;
  }

  /**
   * Get payment error message details
   * @param errorMessage - Raw error message
   */
  static parsePaymentError(errorMessage: string): {
    type: string;
    message: string;
    isRetryable: boolean;
  } {
    const retryableKeywords = [
      'timeout',
      'network',
      'connection',
      'try again',
    ];
    
    const isRetryable = retryableKeywords.some(keyword =>
      errorMessage.toLowerCase().includes(keyword)
    );
    
    return {
      type: isRetryable ? 'RETRYABLE' : 'PERMANENT',
      message: errorMessage,
      isRetryable,
    };
  }
}

export default PaymentHelpers;
