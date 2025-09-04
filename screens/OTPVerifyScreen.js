import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Alert, Platform, ScrollView, useWindowDimensions
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import config from '../utils/config';

export default function OTPVerifyScreen({ route, navigation }) {
  const { userId } = route.params;
  const [otp, setOtp] = useState('');
  const { login } = useAuth();
  const { t } = useLanguage();
  const { width } = useWindowDimensions();
  const isWeb = width > 768;

  const handleVerifyOTP = async () => {
    if (!otp.trim()) {
      Alert.alert(t('error'), t('pleaseEnterOTP'));
      return;
    }

    try {
      const response = await fetch(`${config.BASE_URL}/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, otp }),
      });

      if (!response.ok) throw new Error('Invalid OTP');
      
      const token = await response.text();
      login(token);
      Alert.alert(t('success'), t('loginSuccessMessage'));
      navigation.navigate('Home');

    } catch (err) {
      console.error(err);
      Alert.alert(t('error'), t('invalidOTP'));
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{t('verifyOTP')}</Text>
      <Text style={styles.subtitle}>{t('otpSentTo')} {userId}</Text>
      
      <TextInput
        placeholder={t('enterOTP')}
        placeholderTextColor="#9ca3af"
        value={otp}
        onChangeText={setOtp}
        style={styles.input}
        keyboardType="numeric"
        maxLength={6}
      />

      <TouchableOpacity style={styles.button} onPress={handleVerifyOTP}>
        <Text style={styles.buttonText}>{t('verify')}</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={styles.linkText}>{t('resendOTP')}</Text>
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
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 14,
    color: '#1f2937',
    marginBottom: 20,
    textAlign: 'center',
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
    textAlign: 'center',
    letterSpacing: 2, // OTP spacing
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
