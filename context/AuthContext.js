// context/AuthContext.js
import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { decode as atob } from 'base-64'; // Required for decoding token in web

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  const login = async (token) => {
    await AsyncStorage.setItem('token', token);
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const userData = {
        id: payload.sub,
        token: token,
        name: payload.name,
        phone: payload.phone,
        email: payload.email,
        role: payload.role,
        username: payload.name || 'User'
      };
      setUser(userData);
    } catch (e) {
      console.error('Invalid JWT token', e);
      setUser(null);
    }
  };

  const logout = async () => {
    await AsyncStorage.removeItem('token');
    setUser(null);
  };

  const loadUser = async () => {
    const token = await AsyncStorage.getItem('token');
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const userData = {
          id: payload.sub,
          token: token,
          name: payload.name,
          phone: payload.phone,
          email: payload.email,
          role: payload.role,
          username: payload.name || 'User'
        };
        setUser(userData);
      } catch (e) {
        console.error('Error loading user from token', e);
        setUser(null);
      }
    }
  };

  useEffect(() => {
    loadUser();
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
