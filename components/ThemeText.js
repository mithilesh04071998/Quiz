// components/ThemedText.js
import React from "react";
import { Text } from "react-native";
import { useTheme } from "../context/ThemeContext";

export default function ThemeText({ style, children, ...props }) {
  const { colors } = useTheme();
  return (
    <Text style={[{ color: colors.text }, style]} {...props}>
      {children}
    </Text>
  );
}
