
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { View, StyleSheet } from 'react-native';

export const gradientHeaderBackground = () => (
  <View style={styles.headerWrapper}>
    <LinearGradient
      colors={['#667eea', '#764ba2']}
      style={{ flex: 1 }}
    />
  </View>
);

const styles = StyleSheet.create({
  headerWrapper: {
    flex: 1,
    borderBottomWidth: 3,       // thin line
    borderBottomColor: '#fff',  // white
  },
});

export const defaultHeaderOptions = {
  headerBackground: gradientHeaderBackground,
  headerTintColor: '#fff',
  headerTitleAlign: 'center',
};
