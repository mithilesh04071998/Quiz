// components/ThemedTextSecondary.js
import React from "react";
import { Text } from "react-native";
import { useTheme } from "../context/ThemeContext";

export default function ThemeTextSecondary({ style, ...props }) {
  const { colors } = useTheme();
  return <Text style={[{ color: colors.textSecondary }, style]} {...props} />;
}
