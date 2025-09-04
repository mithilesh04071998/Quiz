import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { useAuth } from '../context/AuthContext';
import QuizHistoryCard from '../components/QuizHistoryCard';
import config from '../utils/config';

const MyAttemptedQuizzesScreen = () => {
  const { user } = useAuth();
  const [attemptedQuizzes, setAttemptedQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchAttemptedQuizzes();
  }, []);

  const fetchAttemptedQuizzes = async () => {
    if (!user || !user.token) {
      setLoading(false);
      return;
    }
    
    try {
      const response = await fetch(`${config.BASE_URL}/user/history`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${user.token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const quizHistory = await response.json();
        setAttemptedQuizzes(Array.isArray(quizHistory) ? quizHistory : []);
      } else {
        setAttemptedQuizzes([]);
      }
    } catch (error) {
      setAttemptedQuizzes([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchAttemptedQuizzes();
  };

  const renderItem = ({ item }) => (
    <View style={styles.quizRow}>
      <QuizHistoryCard quizHistory={item} />
    </View>
  );

  const ListEmptyComponent = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.pageTitle}>My Attempted Quizzes</Text>
      <Text style={styles.emptyText}>No quizzes attempted yet</Text>
      <Text style={styles.emptySubtext}>Start taking quizzes to see them here!</Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading your quiz history...</Text>
      </View>
    );
  }

  return (
    <FlatList
      style={styles.container}
      data={attemptedQuizzes}
      renderItem={renderItem}
      ListEmptyComponent={ListEmptyComponent}
      keyExtractor={(item, index) => `${item.quizId || item.attemptId}-${index}`}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
      showsVerticalScrollIndicator={false}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc'
  },
  loadingText: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center'
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f8fafc'
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    textAlign: 'center',
    marginVertical: 20,
    paddingHorizontal: 16
  },
  emptyText: {
    fontSize: 18,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 8
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center'
  },
  quizRow: {
    paddingHorizontal: 10,
    marginBottom: 1
  }
});

export default MyAttemptedQuizzesScreen;
