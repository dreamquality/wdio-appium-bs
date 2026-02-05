# React Native Payment Setup Guide

This guide provides comprehensive instructions for setting up Google Pay and Apple Pay in your React Native mobile application, along with Google SSO authentication.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Google Pay Setup (Android)](#google-pay-setup-android)
3. [Apple Pay Setup (iOS)](#apple-pay-setup-ios)
4. [Google SSO Setup](#google-sso-setup)
5. [Testing Configuration](#testing-configuration)
6. [Common Issues and Solutions](#common-issues-and-solutions)

## Prerequisites

### General Requirements

- Node.js (version 20.19 or higher)
- React Native 0.60 or higher
- Xcode 12+ (for iOS development)
- Android Studio (for Android development)
- CocoaPods (for iOS dependencies)

### Required NPM Packages

```bash
# Core payment libraries
npm install react-native-google-pay
npm install @stripe/stripe-react-native  # For Apple Pay support
npm install @react-native-google-signin/google-signin

# Additional dependencies
npm install react-native-device-info
npm install react-native-permissions
```

## Google Pay Setup (Android)

### Step 1: Install Dependencies

```bash
npm install react-native-google-pay
```

### Step 2: Configure Android Manifest

Add the following to `android/app/src/main/AndroidManifest.xml`:

```xml
<manifest>
    <application>
        <!-- Google Pay API meta-data -->
        <meta-data
            android:name="com.google.android.gms.wallet.api.enabled"
            android:value="true" />
    </application>
</manifest>
```

### Step 3: Update build.gradle

Add Google Play Services to `android/app/build.gradle`:

```gradle
dependencies {
    implementation 'com.google.android.gms:play-services-wallet:19.2.1'
}
```

### Step 4: Configure Google Pay in Your App

Create a Google Pay configuration file `src/config/googlePayConfig.ts`:

```typescript
export const GOOGLE_PAY_CONFIG = {
  apiVersion: 2,
  apiVersionMinor: 0,
  allowedPaymentMethods: [
    {
      type: 'CARD',
      parameters: {
        allowedAuthMethods: ['PAN_ONLY', 'CRYPTOGRAM_3DS'],
        allowedCardNetworks: ['MASTERCARD', 'VISA', 'AMEX'],
      },
      tokenizationSpecification: {
        type: 'PAYMENT_GATEWAY',
        parameters: {
          gateway: 'stripe', // or your payment gateway
          gatewayMerchantId: 'YOUR_GATEWAY_MERCHANT_ID',
        },
      },
    },
  ],
  merchantInfo: {
    merchantName: 'Your Merchant Name',
    merchantId: 'YOUR_GOOGLE_PAY_MERCHANT_ID', // Optional
  },
  transactionInfo: {
    totalPriceStatus: 'FINAL',
    totalPrice: '0.00',
    currencyCode: 'USD',
    countryCode: 'US',
  },
};
```

### Step 5: Implement Google Pay in React Native

Create `src/services/GooglePayService.ts`:

```typescript
import { GooglePay } from 'react-native-google-pay';
import { GOOGLE_PAY_CONFIG } from '../config/googlePayConfig';

export class GooglePayService {
  /**
   * Check if Google Pay is available on the device
   */
  static async isReadyToPay(): Promise<boolean> {
    try {
      const isReady = await GooglePay.isReadyToPay(GOOGLE_PAY_CONFIG);
      return isReady;
    } catch (error) {
      console.error('Google Pay availability check failed:', error);
      return false;
    }
  }

  /**
   * Request payment with Google Pay
   */
  static async requestPayment(amount: string): Promise<any> {
    try {
      const paymentConfig = {
        ...GOOGLE_PAY_CONFIG,
        transactionInfo: {
          ...GOOGLE_PAY_CONFIG.transactionInfo,
          totalPrice: amount,
        },
      };

      const paymentData = await GooglePay.requestPayment(paymentConfig);
      return paymentData;
    } catch (error) {
      console.error('Google Pay payment failed:', error);
      throw error;
    }
  }
}
```

### Step 6: Create Google Pay Component

Create `src/components/GooglePayButton.tsx`:

```typescript
import React, { useState, useEffect } from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { GooglePayService } from '../services/GooglePayService';

interface GooglePayButtonProps {
  amount: string;
  onSuccess: (paymentData: any) => void;
  onError: (error: Error) => void;
}

export const GooglePayButton: React.FC<GooglePayButtonProps> = ({
  amount,
  onSuccess,
  onError,
}) => {
  const [isAvailable, setIsAvailable] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    checkGooglePayAvailability();
  }, []);

  const checkGooglePayAvailability = async () => {
    const available = await GooglePayService.isReadyToPay();
    setIsAvailable(available);
  };

  const handlePress = async () => {
    setIsLoading(true);
    try {
      const paymentData = await GooglePayService.requestPayment(amount);
      onSuccess(paymentData);
    } catch (error) {
      onError(error as Error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isAvailable) {
    return null; // Don't show button if Google Pay is not available
  }

  return (
    <TouchableOpacity
      style={styles.button}
      onPress={handlePress}
      disabled={isLoading}
      accessibilityLabel="Google Pay"
    >
      {isLoading ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <Text style={styles.buttonText}>Pay with Google Pay</Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    backgroundColor: '#000',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
```

### Step 7: Testing Google Pay

For testing, you'll need:

1. A real Android device or emulator with Google Play Services
2. Google Pay app installed and configured
3. Test payment credentials from your payment gateway

Add test credentials to `.env.test`:

```bash
TEST_GOOGLE_PAY_MERCHANT_ID=your_test_merchant_id
TEST_GATEWAY_MERCHANT_ID=your_test_gateway_id
```

## Apple Pay Setup (iOS)

### Step 1: Install Dependencies

```bash
npm install @stripe/stripe-react-native
cd ios && pod install && cd ..
```

### Step 2: Enable Apple Pay in Xcode

1. Open your project in Xcode
2. Select your app target
3. Go to "Signing & Capabilities"
4. Click "+ Capability" and add "Apple Pay"
5. Configure your Merchant IDs

### Step 3: Configure Merchant IDs

1. Go to [Apple Developer Portal](https://developer.apple.com/)
2. Navigate to Certificates, Identifiers & Profiles
3. Create a new Merchant ID under Identifiers
4. Note your Merchant ID (e.g., `merchant.com.yourcompany.app`)

### Step 4: Update Info.plist

Add the following to `ios/YourApp/Info.plist`:

```xml
<key>NSApplePayUsageDescription</key>
<string>We use Apple Pay to securely process your payments</string>
```

### Step 5: Configure Apple Pay in Your App

Create `src/config/applePayConfig.ts`:

```typescript
export const APPLE_PAY_CONFIG = {
  merchantIdentifier: 'merchant.com.yourcompany.app',
  supportedNetworks: ['visa', 'masterCard', 'amex'],
  merchantCapabilities: ['3DS', 'debit', 'credit'],
  countryCode: 'US',
  currencyCode: 'USD',
};
```

### Step 6: Implement Apple Pay Service

Create `src/services/ApplePayService.ts`:

```typescript
import { Platform } from 'react-native';
import { isPlatformPaySupported, confirmPlatformPayPayment } from '@stripe/stripe-react-native';
import { APPLE_PAY_CONFIG } from '../config/applePayConfig';

export class ApplePayService {
  /**
   * Check if Apple Pay is available on the device
   */
  static async isAvailable(): Promise<boolean> {
    if (Platform.OS !== 'ios') {
      return false;
    }

    try {
      const { isSupported } = await isPlatformPaySupported();
      return isSupported;
    } catch (error) {
      console.error('Apple Pay availability check failed:', error);
      return false;
    }
  }

  /**
   * Present Apple Pay payment sheet
   */
  static async presentPaymentSheet(
    amount: string,
    paymentIntentClientSecret: string
  ): Promise<any> {
    try {
      const { error } = await confirmPlatformPayPayment(
        paymentIntentClientSecret,
        {
          applePay: {
            cartItems: [
              {
                label: 'Payment',
                amount: amount,
                paymentType: 'Immediate',
              },
            ],
            merchantCountryCode: APPLE_PAY_CONFIG.countryCode,
            currencyCode: APPLE_PAY_CONFIG.currencyCode,
          },
        }
      );

      if (error) {
        throw error;
      }

      return { success: true };
    } catch (error) {
      console.error('Apple Pay payment failed:', error);
      throw error;
    }
  }
}
```

### Step 7: Create Apple Pay Component

Create `src/components/ApplePayButton.tsx`:

```typescript
import React, { useState, useEffect } from 'react';
import { TouchableOpacity, Text, StyleSheet, Platform, ActivityIndicator } from 'react-native';
import { ApplePayService } from '../services/ApplePayService';

interface ApplePayButtonProps {
  amount: string;
  clientSecret: string;
  onSuccess: () => void;
  onError: (error: Error) => void;
}

export const ApplePayButton: React.FC<ApplePayButtonProps> = ({
  amount,
  clientSecret,
  onSuccess,
  onError,
}) => {
  const [isAvailable, setIsAvailable] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    checkApplePayAvailability();
  }, []);

  const checkApplePayAvailability = async () => {
    const available = await ApplePayService.isAvailable();
    setIsAvailable(available);
  };

  const handlePress = async () => {
    setIsLoading(true);
    try {
      await ApplePayService.presentPaymentSheet(amount, clientSecret);
      onSuccess();
    } catch (error) {
      onError(error as Error);
    } finally {
      setIsLoading(false);
    }
  };

  // Only show on iOS
  if (Platform.OS !== 'ios' || !isAvailable) {
    return null;
  }

  return (
    <TouchableOpacity
      style={styles.button}
      onPress={handlePress}
      disabled={isLoading}
      accessibilityLabel="Apple Pay"
    >
      {isLoading ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <Text style={styles.buttonText}> Pay</Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    backgroundColor: '#000',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
```

## Google SSO Setup

### Step 1: Install Dependencies

```bash
npm install @react-native-google-signin/google-signin
cd ios && pod install && cd ..
```

### Step 2: Configure Google Console

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable Google Sign-In API
4. Create OAuth 2.0 credentials:
   - For Android: Create Android OAuth client
   - For iOS: Create iOS OAuth client
   - For Web: Create Web OAuth client (for testing)

### Step 3: Configure Android

Add to `android/app/build.gradle`:

```gradle
dependencies {
    implementation 'com.google.android.gms:play-services-auth:20.7.0'
}
```

### Step 4: Configure iOS

No additional configuration needed if you've installed the pod.

### Step 5: Initialize Google Sign-In

Create `src/services/GoogleSSOService.ts`:

```typescript
import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';

export class GoogleSSOService {
  /**
   * Configure Google Sign-In
   */
  static configure() {
    GoogleSignin.configure({
      webClientId: 'YOUR_WEB_CLIENT_ID.apps.googleusercontent.com',
      offlineAccess: true,
      hostedDomain: '',
      forceCodeForRefreshToken: true,
      accountName: '',
      iosClientId: 'YOUR_IOS_CLIENT_ID.apps.googleusercontent.com', // Optional
    });
  }

  /**
   * Check if user is signed in
   */
  static async isSignedIn(): Promise<boolean> {
    return await GoogleSignin.isSignedIn();
  }

  /**
   * Sign in with Google
   */
  static async signIn(): Promise<any> {
    try {
      await GoogleSignin.hasPlayServices();
      const userInfo = await GoogleSignin.signIn();
      return userInfo;
    } catch (error: any) {
      if (error.code === statusCodes.SIGN_IN_CANCELLED) {
        console.log('User cancelled the login');
      } else if (error.code === statusCodes.IN_PROGRESS) {
        console.log('Sign in is in progress');
      } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        console.log('Play services not available');
      } else {
        console.error('Google Sign-In error:', error);
      }
      throw error;
    }
  }

  /**
   * Sign out
   */
  static async signOut(): Promise<void> {
    try {
      await GoogleSignin.signOut();
    } catch (error) {
      console.error('Sign out error:', error);
    }
  }

  /**
   * Get current user
   */
  static async getCurrentUser(): Promise<any> {
    try {
      const userInfo = await GoogleSignin.signInSilently();
      return userInfo;
    } catch (error) {
      console.error('Get current user error:', error);
      return null;
    }
  }
}
```

### Step 6: Create Google Sign-In Component

Create `src/components/GoogleSignInButton.tsx`:

```typescript
import React, { useState, useEffect } from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { GoogleSSOService } from '../services/GoogleSSOService';

interface GoogleSignInButtonProps {
  onSuccess: (userInfo: any) => void;
  onError: (error: Error) => void;
}

export const GoogleSignInButton: React.FC<GoogleSignInButtonProps> = ({
  onSuccess,
  onError,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isSignedIn, setIsSignedIn] = useState(false);

  useEffect(() => {
    GoogleSSOService.configure();
    checkSignInStatus();
  }, []);

  const checkSignInStatus = async () => {
    const signedIn = await GoogleSSOService.isSignedIn();
    setIsSignedIn(signedIn);
  };

  const handlePress = async () => {
    setIsLoading(true);
    try {
      const userInfo = await GoogleSSOService.signIn();
      setIsSignedIn(true);
      onSuccess(userInfo);
    } catch (error) {
      onError(error as Error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isSignedIn) {
    return null; // Don't show if already signed in
  }

  return (
    <TouchableOpacity
      style={styles.button}
      onPress={handlePress}
      disabled={isLoading}
      accessibilityLabel="Sign in with Google"
    >
      {isLoading ? (
        <ActivityIndicator color="#4285F4" />
      ) : (
        <Text style={styles.buttonText}>Sign in with Google</Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  buttonText: {
    color: '#4285F4',
    fontSize: 16,
    fontWeight: '600',
  },
});
```

## Testing Configuration

### Environment Variables

Create `.env.test` file:

```bash
# Google SSO
TEST_GOOGLE_EMAIL=your_test_email@gmail.com
TEST_GOOGLE_PASSWORD=your_test_password

# Google Pay
GOOGLE_PAY_MERCHANT_ID=your_merchant_id
GOOGLE_PAY_GATEWAY_MERCHANT_ID=your_gateway_merchant_id

# Apple Pay
APPLE_PAY_MERCHANT_ID=merchant.com.yourcompany.app

# Test Cards
TEST_CARD_NUMBER=4111111111111111
TEST_CARD_CVV=123
TEST_CARD_EXPIRY=12/25
```

### Test Element Accessibility

Ensure all payment elements have proper `accessibilityLabel` or `testID`:

```typescript
// Good practices for test automation
<TouchableOpacity
  testID="google-pay-button"
  accessibilityLabel="Pay with Google Pay"
  onPress={handleGooglePay}
>
  <Text>Google Pay</Text>
</TouchableOpacity>

<TouchableOpacity
  testID="apple-pay-button"
  accessibilityLabel="Apple Pay"
  onPress={handleApplePay}
>
  <Text> Pay</Text>
</TouchableOpacity>

<TouchableOpacity
  testID="google-signin-button"
  accessibilityLabel="Sign in with Google"
  onPress={handleGoogleSignIn}
>
  <Text>Sign in with Google</Text>
</TouchableOpacity>
```

## Common Issues and Solutions

### Google Pay Issues

#### Issue: "Google Pay not available"
**Solution:**
- Ensure Google Play Services is installed and up to date
- Check that the device/emulator has Google Pay app configured
- Verify your merchant ID configuration

#### Issue: "Payment method not supported"
**Solution:**
- Check `allowedCardNetworks` in your configuration
- Verify your payment gateway supports the card type
- Ensure proper tokenization configuration

### Apple Pay Issues

#### Issue: "Apple Pay not available on device"
**Solution:**
- Check device compatibility (iPhone 6+ required)
- Verify Apple Pay is set up in Wallet app
- Ensure proper capability configuration in Xcode

#### Issue: "Merchant validation failed"
**Solution:**
- Verify your Merchant ID is correct
- Ensure Merchant ID is properly configured in Apple Developer Portal
- Check that your app's bundle ID matches the Merchant ID configuration

### Google SSO Issues

#### Issue: "Sign in cancelled by user"
**Solution:**
- This is expected behavior - handle gracefully in your app
- Provide clear messaging about why sign-in is needed

#### Issue: "Play Services not available"
**Solution:**
- Ensure Google Play Services is installed on the device
- Update Google Play Services to the latest version
- Test on a real device if using an emulator

#### Issue: "DEVELOPER_ERROR"
**Solution:**
- Verify your OAuth client IDs are correct
- Ensure SHA-1 fingerprint is registered in Google Console
- Check that package name matches your app's package name

### Testing Issues

#### Issue: "Element not found during test"
**Solution:**
- Add proper `accessibilityLabel` or `testID` to all interactive elements
- Use explicit waits instead of hard-coded delays
- Verify element selectors match actual element attributes

#### Issue: "Payment test fails in CI/CD"
**Solution:**
- Use test/sandbox environment credentials
- Mock payment APIs for unit tests
- Use real device testing for integration tests
- Configure proper test accounts in payment gateway

## Security Best Practices

1. **Never commit sensitive credentials** to version control
2. **Use environment variables** for configuration
3. **Implement proper error handling** for payment failures
4. **Validate amounts** on both client and server
5. **Use HTTPS** for all payment-related API calls
6. **Implement proper session management** for SSO
7. **Log payment events** (without sensitive data) for debugging
8. **Follow PCI DSS compliance** guidelines

## Additional Resources

- [Google Pay Android Integration](https://developers.google.com/pay/api/android/overview)
- [Apple Pay Developer Guide](https://developer.apple.com/apple-pay/)
- [Google Sign-In for React Native](https://github.com/react-native-google-signin/google-signin)
- [Stripe React Native SDK](https://stripe.com/docs/payments/accept-a-payment?platform=react-native)
- [WebdriverIO Mobile Testing](https://webdriver.io/docs/mobile-testing/)
- [Appium Documentation](http://appium.io/docs/en/latest/)

## Support

For issues or questions:
1. Check the [Common Issues](#common-issues-and-solutions) section
2. Review test logs in the `reporters/` directory
3. Check Appium Inspector for element selectors
4. Consult payment gateway documentation
5. Open an issue in the project repository
