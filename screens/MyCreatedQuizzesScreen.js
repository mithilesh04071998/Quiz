import React, { useState, useEffect, useLayoutEffect } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, TouchableOpacity } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import QuizCard from '../components/CreatorQuizCard';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import config from '../utils/config';
import ThemeText from '../components/ThemeText';
import ThemeTextSecondary from '../components/ThemeTextSecondary';
import { useTheme } from '../context/ThemeContext';

const MyCreatedQuizzesScreen = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const navigation = useNavigation();

  const [createdQuizzes, setCreatedQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('active');
  const {colors} = useTheme();

  // Header add quiz button
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          style={styles.headerAddButton}
          onPress={() => navigation.navigate('CreateQuiz')}
          activeOpacity={0.7}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="add" size={24} color="#fff" />
        </TouchableOpacity>
      ),
    });
  }, []);

  useEffect(() => {
    fetchCreatedQuizzes();
  }, []);

  const fetchCreatedQuizzes = async () => {
    if (!user || !user.token) {
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(
        `${config.BASE_URL}/quiz/search?isCreatedByUser=true`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${user.token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.ok) {
        const quizzes = await response.json();
        setCreatedQuizzes(quizzes);
      } else {
        console.log('Failed to fetch created quizzes, status:', response.status);
        setCreatedQuizzes([]);
      }
    } catch (error) {
      console.error('Error fetching created quizzes:', error);
      setCreatedQuizzes([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchCreatedQuizzes();
  };

  // 🔹 Filter quizzes based on start/end time
  const filterQuizzesByTab = () => {
    const now = new Date();

    switch (activeTab) {
      case 'active':
        return createdQuizzes.filter(
          (q) => new Date(q.startTime) <= now && new Date(q.endTime) >= now
        );
      case 'upcoming':
        return createdQuizzes.filter((q) => new Date(q.startTime) > now);
      case 'completed':
        return createdQuizzes.filter((q) => new Date(q.endTime) < now);
      default:
        return createdQuizzes;
    }
  };

  const prepareDataWithHeaders = () => {
    const filteredQuizzes = filterQuizzesByTab();
    const data = [];

    if (filteredQuizzes.length > 0) {
      for (let i = 0; i < filteredQuizzes.length; i += 2) {
        const pair = filteredQuizzes.slice(i, i + 2);
        data.push({ type: 'quiz-row', quizzes: pair });
      }
    } else {
      data.push({ type: 'empty', message: t('noQuizzesCreated') });
    }

    return data;
  };

  const renderItem = ({ item }) => {
    if (item.type === 'empty') {
      return (
        <View style={styles.emptyContainer}>
          <ThemeText style={styles.emptyText}>{item.message}</ThemeText>
        </View>
      );
    }

    if (item.type === 'quiz-row') {
      return (
        <View style={styles.quizRow}>
          {item.quizzes.map((quiz) => (
            <QuizCard key={quiz.id} quiz={quiz} user={user} />
          ))}
          {item.quizzes.length === 1 && <View style={styles.emptyCard} />}
        </View>
      );
    }

    return null;
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ThemeText style={styles.loadingText}>Loading your created quizzes...</ThemeText>
      </View>
    );
  }

  const data = prepareDataWithHeaders();

  return (
    <View style={styles.container}>
      {/* 🔹 Modern switch section */}
      <View style={[styles.tabContainer, {backgroundColor: colors.card}]}>
        {['active', 'upcoming', 'completed'].map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[
              styles.tabButton,
              activeTab === tab && styles.activeTabButton,
            ]}
            onPress={() => setActiveTab(tab)}
          >
            <ThemeTextSecondary
              style={[
                styles.tabText,
                activeTab === tab && styles.activeTabText,
              ]}
            >
              {tab === 'active'
                ? `${t('active')}`
                : tab === 'upcoming'
                ? `${t('upcoming')}`
                : `${t('completed')}`}
            </ThemeTextSecondary>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={data}
        renderItem={renderItem}
        keyExtractor={(item, index) => `${item.type}-${index}`}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
  },
  // 🔹 New tab switch styles
  tabContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderRadius: 12,
    marginVertical: 12,
    padding: 4,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  activeTabButton: {
    backgroundColor: '#667eea',
  },
  tabText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
  },
  activeTabText: {
    color: '#fff',
  },
  quizRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  emptyCard: {
    flex: 1,
    maxWidth: '48%',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
  },
  loadingText: {
    fontSize: 16,
    color: '#64748b',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyText: {
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 8,
  },
  headerAddButton: {
    backgroundColor: '#667eea',
    borderRadius: 20,
    padding: 8,
    marginRight: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 2 },
    minWidth: 40,
    minHeight: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default MyCreatedQuizzesScreen;
