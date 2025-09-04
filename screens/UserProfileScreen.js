import React, { useState, useEffect } from 'react';
import { ScrollView, Text, StyleSheet, View, Dimensions } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import UserInfoCard from '../components/UserInfoCard';
import { Ionicons } from '@expo/vector-icons';
import config from '../utils/config';
import { useTheme } from '../context/ThemeContext';
import ThemeText from '../components/ThemeText'
import ThemeTextSecondary from '../components/ThemeTextSecondary';

const { width } = Dimensions.get('window');

const UserProfileScreen = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [userProfile, setUserProfile] = useState(null);
   const { isDark, colors, toggleTheme } = useTheme();

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      const response = await fetch(`${config.BASE_URL}/user/data`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${user.token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const profileData = await response.json();
        setUserProfile(profileData);
      } else {
        setUserProfile(user); // fallback
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
      setUserProfile(user);
    }
  };

  const StatCard = ({ icon, label, value, color }) => (
    <View style={[styles.card, { borderLeftColor: color }, {backgroundColor: colors.card}]}>
      <Ionicons name={icon} size={22} color={color} style={{ marginRight: 8 }} />
      <View style={{ flexShrink: 1 }}>
        <ThemeText style={styles.value}>{value ?? 0}</ThemeText>
        <ThemeTextSecondary style={styles.label} numberOfLines={2} ellipsizeMode="tail">{label}</ThemeTextSecondary>
      </View>
    </View>
  );

  const renderRow = (cards) => (
    <View style={[styles.row]}>
      {cards.map((c, idx) => <StatCard key={idx} {...c} />)}
    </View>
  );

  if (!userProfile) return <Text style={{ textAlign: 'center', marginTop: 20 }}>{t('loading') ?? 'Loading...'}</Text>;

  return (
    <ScrollView style={styles.container}>
      <UserInfoCard user={userProfile || user} onUserUpdate={fetchUserProfile} />

      {/* Ranking */}
      <ThemeText style={styles.sectionTitle}>{t('ranking')}</ThemeText>
      {renderRow([{ icon: "trophy", label: t('globalRank'), value: userProfile.globalRank, color: "#ff9800" }])}

      {/* Performance */}
      <ThemeText style={styles.sectionTitle}>{t('performance')}</ThemeText>
      {renderRow([
        { icon: "stats-chart", label: t('accuracy'), value: `${userProfile.accuracy ?? 0}%`, color: "#4caf50" },
        { icon: "checkmark-done", label: t('quizzesCompleted'), value: userProfile.quizzesCompleted ?? 0, color: "#2196f3" },
      ])}

      {/* Achievements */}
      <ThemeText style={styles.sectionTitle}>{t('achievements')}</ThemeText>
      {renderRow([
        { icon: "medal", label: t('medalsEarned'), value: userProfile.medalsEarned ?? 0, color: "#e91e63" },
        { icon: "ribbon", label: t('badgesEarned'), value: userProfile.badgesEarned ?? 0, color: "#9c27b0" },
      ])}
      {renderRow([
        { icon: "flame", label: t('streakDays'), value: userProfile.streakDays ?? 0, color: "#f44336" },
        { icon: "podium", label: t('privateQuizTopCount'), value: userProfile.privateQuizTopCount ?? 0, color: "#ff5722" },
        { icon: "podium-outline", label: t('publicQuizTopCount'), value: userProfile.publicQuizTopCount ?? 0, color: "#03a9f4" },
      ])}

      {/* Quiz Creation */}
      <ThemeText style={styles.sectionTitle}>{t('quizCreation')}</ThemeText>
      {renderRow([
        { icon: "create", label: t('totalCreated'), value: userProfile.quizCreated ?? 0, color: "#795548" },
        { icon: "lock-closed", label: t('privateQuizCreated'), value: userProfile.privateQuizCreated ?? 0, color: "#607d8b" },
      ])}
      {renderRow([
        { icon: "earth", label: t('publicQuizCreated'), value: userProfile.publicQuizCreated ?? 0, color: "#009688" },
        { icon: "person", label: t('individualQuizCreated'), value: userProfile.individualQuizCreated ?? 0, color: "#3f51b5" },
      ])}

      {/* Quiz Participation */}
      <ThemeText style={styles.sectionTitle}>{t('quizParticipation')}</ThemeText>
      {renderRow([
        { icon: "play", label: t('totalParticipated'), value: userProfile.quizParticipated ?? 0, color: "#673ab7" },
        { icon: "lock-open", label: t('privateQuizParticipated'), value: userProfile.privateQuizParticipated ?? 0, color: "#ff5722" },
        { icon: "people", label: t('publicQuizParticipated'), value: userProfile.publicQuizParticipated ?? 0, color: "#00bcd4" },
      ])}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginVertical: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12, flexWrap: 'wrap' },
  card: {
    flexBasis: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    marginBottom: 12,
    borderRadius: 12,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  value: { fontSize: 16, fontWeight: 'bold' },
  label: { fontSize: 13 },
});

export default UserProfileScreen;
