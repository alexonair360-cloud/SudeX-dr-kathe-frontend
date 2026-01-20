import { GoogleAuth } from '@codetrix-studio/capacitor-google-auth';
import { Capacitor } from '@capacitor/core';

export const nativeGoogleLogin = async () => {
    if (!Capacitor.isNativePlatform()) {
        throw new Error('Native login called on web platform');
    }

    try {
        const result = await GoogleAuth.signIn();
        console.log('Native Google Sign-In Result:', result);

        // The codetrix-studio plugin returns the token directly in the result
        return {
            access_token: result.authentication?.accessToken || result.accessToken,
            id_token: result.authentication?.idToken || result.idToken,
            profile: result
        };
    } catch (error) {
        console.error('Native Google Login Error:', error);
        throw error;
    }
};

export const isNative = () => Capacitor.isNativePlatform();
