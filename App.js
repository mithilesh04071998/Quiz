// App.js
import React, { useEffect, useContext } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { NavigationContainer, DefaultTheme, DarkTheme } from "@react-navigation/native";
import { AuthProvider, AuthContext } from "./context/AuthContext";
import { LanguageProvider } from "./context/LanguageContext";
import AppNavigator from "./navigation/AppNavigator";
import { registerForPushNotificationsAsync } from "./notificationConfig";
import { ThemeProvider, useTheme } from "./context/ThemeContext";
import config from "./utils/config";

function MainApp() {
  const { user } = useContext(AuthContext);
  const { isDark, colors } = useTheme();

  useEffect(() => {
    async function setupPushToken() {
      if (user) {
        const token = await registerForPushNotificationsAsync();
        if (token) {
          try {
            await fetch(`${config.BASE_URL}/notifications/register-token`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                userId: user.id,
                token: token,
              }),
            });
          } catch (error) {
            console.error("Error sending push token:", error);
          }
        }
      }
    }
    setupPushToken();
  }, [user]);

  const navigationTheme = {
    ...(isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDark ? DarkTheme.colors : DefaultTheme.colors),
      background: colors.background,
      text: colors.text,
      primary: "#6200ee",      // keep your primary
      card: colors.background, // header/drawer bg
      border: "transparent",
      notification: "#ff80ab",
    },
  };

  return (
    <NavigationContainer
      theme={navigationTheme}
    >
      <AppNavigator />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <LanguageProvider>
        <AuthProvider>
          <ThemeProvider>
            <MainApp />
          </ThemeProvider>
        </AuthProvider>
      </LanguageProvider>
    </GestureHandlerRootView>
  );
}
