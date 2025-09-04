import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, TouchableOpacity } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import QuizCard from '../components/ActiveQuizCard';
import moment from 'moment';
import config from '../utils/config';
import ThemeTextSecondary from '../components/ThemeTextSecondary';
import ThemeText from '../components/ThemeText';
import { useTheme } from '../context/ThemeContext';

const QuizListPage = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [allQuizzes, setAllQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('active');
  const {colors} = useTheme();
 
  useEffect(() => {
    fetchQuizzes();
  }, []);

  const fetchQuizzes = async () => {
    if (!user || !user.token) {
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`${config.BASE_URL}/quiz/search`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${user.token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const quizzes = await response.json();
        setAllQuizzes(quizzes);
      } else {
        setAllQuizzes([]);
      }
    } catch (error) {
      setAllQuizzes([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchQuizzes();
  };

  const filterQuizzes = () => {
    const activeQuizzes = allQuizzes.filter(quiz =>
      moment().isAfter(moment(quiz.startTime)) &&
      moment().isBefore(moment(quiz.endTime)) &&
      !quiz.completed
    );

    const upcomingQuizzes = allQuizzes.filter(quiz =>
      moment().isBefore(moment(quiz.startTime)) && !quiz.completed
    );

    return activeTab === 'active' ? activeQuizzes : upcomingQuizzes;
  };

  const renderItem = ({ item }) => (
    <View style={styles.quizWrapper}>
      <QuizCard quiz={item} user={user} />
    </View>
  );

  const ListEmptyComponent = () => (
    <View style={styles.emptyContainer}>
      <ThemeText style={styles.emptyText}>{t('noQuizzesAvailable')}</ThemeText>
      <ThemeText style={styles.emptySubtext}>{t('checkBackLater')}</ThemeText>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ThemeText style={styles.loadingText}>{t('loadingQuizzes')}</ThemeText>
      </View>
    );
  }

  const data = filterQuizzes();

  return (
    <View style={styles.container}>
      {/* Segmented Tabs */}
      <View style={styles.headerContainer}>
        <View style={[styles.segmentedControl, {backgroundColor: colors.card}]}>
          <TouchableOpacity
            style={[styles.segmentButton, activeTab === 'active' && styles.activeSegment]}
            onPress={() => setActiveTab('active')}
          >
            <ThemeTextSecondary style={[styles.segmentText, activeTab === 'active' && styles.activeSegmentText]}>
              {t('active')}
            </ThemeTextSecondary>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.segmentButton, activeTab === 'upcoming' && styles.activeSegment]}
            onPress={() => setActiveTab('upcoming')}
          >
            <ThemeTextSecondary style={[styles.segmentText, activeTab === 'upcoming' && styles.activeSegmentText]}>
              {t('upcoming')}
            </ThemeTextSecondary>
          </TouchableOpacity>
        </View>
      </View>

      {/* Quiz List */}
      <FlatList
        data={data}
        renderItem={renderItem}
        ListEmptyComponent={ListEmptyComponent}
        keyExtractor={(item) => `${item.id}`}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
        numColumns={2}   // ✅ fixes empty space issue
        columnWrapperStyle={styles.quizRow}  // spacing for rows
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 12,
  },
  headerContainer: {
    marginTop: 12,
    marginBottom: 20,
    alignItems: 'center',
  },
  segmentedControl: {
    flexDirection: 'row',
    borderRadius: 25,
    padding: 4,
  },
  segmentButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 20,
    alignItems: 'center',
  },
  activeSegment: {
    backgroundColor: '#2563eb',
  },
  segmentText: {
    fontSize: 14,
    fontWeight: '600'
  },
  activeSegmentText: {
    color: 'white',
  },
  quizRow: {
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  quizWrapper: {
    flex: 1,
    marginHorizontal: 4,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#64748b',
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 50,
    paddingHorizontal: 20,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#94a3b8',
    textAlign: 'center',
  },
});

export default QuizListPage;
