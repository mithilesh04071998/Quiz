import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, Platform, ScrollView, useWindowDimensions } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import config from "../utils/config";

export default function LoginScreen({ navigation }) {
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuth();
  const { t } = useLanguage();
  const { width } = useWindowDimensions();
  const isWeb = width > 768;

  const handleLogin = async () => {
    if (!emailOrPhone || !password) {
      Alert.alert(t('error'), t('pleaseEnterBothFields'));
      return;
    }

    try {
      const response = await fetch(`${config.BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: emailOrPhone, password }),
      });

      if (!response.ok) {
        throw new Error('Invalid credentials');
      }

      const token = await response.text(); 
      login(token); 
      Alert.alert(t('success'), t('loginSuccessMessage'));
      navigation.navigate('Home');
    } catch (err) {
      console.error('Login failed:', err.message);
      Alert.alert(t('loginFailed'), t('incorrectCredentials'));
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{t('loginToQuizosphere')}</Text>

      <TextInput
        placeholder={t('emailOrPhone')}
        placeholderTextColor="#9ca3af"
        value={emailOrPhone}
        onChangeText={setEmailOrPhone}
        autoCapitalize="none"
        style={styles.input}
        keyboardType="email-address"
      />

      <TextInput
        placeholder={t('password')}
        placeholderTextColor="#9ca3af"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        style={styles.input}
      />

      <TouchableOpacity style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}>{t('signIn')}</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('OTPLogin')}>
        <Text style={styles.linkText}>{t('loginWithOTP')}</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
        <Text style={styles.linkText}>{t('dontHaveAccount')}</Text>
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
    backgroundColor: '#f0f9ff',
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
