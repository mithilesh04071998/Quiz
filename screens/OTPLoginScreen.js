import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Alert, Platform, ScrollView, useWindowDimensions
} from 'react-native';
import { useLanguage } from '../context/LanguageContext';
import config from '../utils/config';

export default function OTPLoginScreen({ navigation }) {
  const [userId, setUserId] = useState('');
  const { t } = useLanguage();
  const { width } = useWindowDimensions();
  const isWeb = width > 768;

  const handleSendOTP = async () => {
    if (!userId.trim()) {
      Alert.alert(t('error'), t('pleaseEnterMobileOrEmail'));
      return;
    }

    try {
      const response = await fetch(`${config.BASE_URL}/auth/request-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      });

      if (!response.ok) throw new Error('Failed to send OTP');
      console.log(userId);
      Alert.alert(t('otpSent'), t('checkMobileEmail'));
      navigation.navigate('OTPVerify', { userId });

    } catch (err) {
      console.error(err);
      Alert.alert(t('error'), t('failedToSendOTP'));
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{t('loginWithOTP')}</Text>
      
      <TextInput
        placeholder={t('mobileNumberOrEmail')}
        placeholderTextColor="#9ca3af"
        value={userId}
        onChangeText={setUserId}
        style={styles.input}
        keyboardType="email-address"
      />

      <TouchableOpacity style={styles.button} onPress={handleSendOTP}>
        <Text style={styles.buttonText}>{t('sendOTP')}</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Login')}>
        <Text style={styles.linkText}>{t('backToSignIn')}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: Platform.OS === 'web' ? 60 : 100,
    paddingHorizontal: 24,
    flexGrow: 1,
    alignItems: 'center',
    backgroundColor: '#f0f9ff', // same as Sign In
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#1e3a8a',
    marginBottom: 30,
  },
  input: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#ffffff',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    width: '100%',
    marginBottom: 16,
    maxWidth: 420,
    color: '#1f2937',
  },
  button: {
    backgroundColor: '#2563eb',
    paddingVertical: 14,
    paddingHorizontal: 30,
    borderRadius: 10,
    marginTop: 10,
    width: '100%',
    maxWidth: 420,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  linkText: {
    marginTop: 20,
    color: '#1e40af',
    fontSize: 14,
    textDecorationLine: 'underline',
  },
});
