// screens/NotificationListScreen.js
import React, { useEffect, useState } from "react";
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../context/AuthContext";
import config from '../utils/config';
import ThemeText from '../components/ThemeText';
import { useTheme } from '../context/ThemeContext';
import ThemeTextSecondary from '../components/ThemeTextSecondary';


export default function NotificationListScreen({ navigation }) {
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const {colors} = useTheme();

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await fetch(`${config.BASE_URL}/notifications/user/${user.id}`); // 🔹 Replace `1` with logged-in userId
        const data = await res.json();
        setNotifications(data);
      } catch (err) {
        console.error("Failed to load notifications", err);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, []);

  if (loading) {
    return <ActivityIndicator size="large" style={{ marginTop: 50 }} />;
  }

  const renderItem = ({ item }) => (
    <TouchableOpacity style={[styles.card, {backgroundColor: colors.card}]}>
      <Ionicons name="notifications" size={24} color="#3b82f6" style={{ marginRight: 10 }} />
      <View style={{ flex: 1 }}>
        <ThemeText style={styles.title}>{item.title}</ThemeText>
        <ThemeTextSecondary style={styles.body}>{item.message}</ThemeTextSecondary>
        <Text style={styles.time}>{new Date(item.timestamp).toLocaleString()}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {notifications.length === 0 ? (
        <ThemeText style={styles.empty}>No notifications yet 📭</ThemeText>
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 10 },
  card: {
    flexDirection: "row",
    padding: 12,
    marginBottom: 10,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  title: { fontSize: 16, fontWeight: "bold"},
  body: { fontSize: 14, marginTop: 4 },
  time: { fontSize: 12, color: "#9ca3af", marginTop: 6 },
  empty: { textAlign: "center", marginTop: 50, fontSize: 16 },
});
