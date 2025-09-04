import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  ScrollView, 
  StyleSheet, 
  Alert,
  Platform 
} from 'react-native';
import { LinearGradient } from "expo-linear-gradient";
import { useRoute, useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import moment from 'moment';
import config from '../utils/config';
import ThemeTextSecondary from '../components/ThemeTextSecondary';
import ThemeText from '../components/ThemeText';
import { useTheme } from '../context/ThemeContext';

const QuizDetailPage = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { user } = useAuth();
  const { quizId, showJoinButton } = route.params;
  
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const {colors} = useTheme();

  useEffect(() => {
    fetchQuizDetails();
  }, []);

  const fetchQuizDetails = async () => {
    try {
      const response = await fetch(`${config.BASE_URL}/quiz/${quizId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${user.token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const quizData = await response.json();
        setQuiz(quizData);
      } else {
        Alert.alert('Error', 'Failed to load quiz details');
      }
    } catch (error) {
      console.error('Error fetching quiz details:', error);
      Alert.alert('Error', 'Failed to load quiz details');
    } finally {
      setLoading(false);
    }
  };

  const joinQuiz = () => {
    console.log('joinQuiz function called');
    
    if (!user) {
      if (Platform.OS === 'web') {
        const shouldLogin = window.confirm('Please login to join the quiz');
        if (shouldLogin) {
          navigation.navigate('Login');
        }
      } else {
        Alert.alert('Login Required', 'Please login to join the quiz');
      }
      return;
    }

    const now = moment();
    const startTime = moment(quiz.startTime);
    const endTime = moment(quiz.endTime);

    if (now.isBefore(startTime)) {
      if (Platform.OS === 'web') {
        window.alert('This quiz has not started yet');
      } else {
        Alert.alert('Quiz Not Started', 'This quiz has not started yet');
      }
      return;
    }

    if (now.isAfter(endTime)) {
      if (Platform.OS === 'web') {
        window.alert('This quiz has already ended');
      } else {
        Alert.alert('Quiz Ended', 'This quiz has already ended');
      }
      return;
    }

    const confirmMessage = `You are about to join "${quiz.title}". Duration: ${Math.floor(quiz.durationSeconds / 60)} minutes. Are you ready?`;
    
    if (Platform.OS === 'web') {
      const shouldJoin = window.confirm(confirmMessage);
      if (shouldJoin) {
        console.log('Navigating to QuizTakingScreen with quizId:', quiz.id);
        navigation.navigate('QuizTaking', { quizId: quiz.id });
      }
    } else {
      Alert.alert(
        'Join Quiz',
        confirmMessage,
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Join Quiz', 
            onPress: () => {
              console.log('Navigating to QuizTakingScreen with quizId:', quiz.id);
              navigation.navigate('QuizTaking', { quizId: quiz.id });
            }
          }
        ]
      );
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ThemeText style={styles.loadingText}>Loading quiz details...</ThemeText>
      </View>
    );
  }

  if (!quiz) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Quiz not found</Text>
      </View>
    );
  }

  const formatDuration = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.headerWrapper}>
        <LinearGradient
          colors={colors.isDark?[colors.card, colors.box]: ['#db8989ff', '#7f8783ff']}
          style={styles.headerGradient}
        >
          <ThemeText style={styles.title}>{quiz.title}</ThemeText>
          <ThemeTextSecondary style={styles.description}>
            {quiz.description}
          </ThemeTextSecondary>
        </LinearGradient>
      </View>

      <View style={[styles.infoCard, {backgroundColor: colors.card}]}>
        <ThemeText style={styles.cardTitle}>📊 Quiz Information</ThemeText>
        
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Duration:</Text>
          <ThemeText style={styles.infoValue}>{formatDuration(quiz.durationSeconds)}</ThemeText>
        </View>
        
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Questions:</Text>
          <ThemeText style={styles.infoValue}>{quiz.totalQuestions || quiz.size}</ThemeText>
        </View>
        
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Difficulty:</Text>
          <ThemeText style={styles.infoValue}>{quiz.difficulty || 'Medium'}</ThemeText>
        </View>
        
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Admin:</Text>
          <ThemeText style={styles.infoValue}>{quiz.adminId}</ThemeText>
        </View>
        
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Topics:</Text>
          <View style={styles.topicsContainer}>
            {quiz.topics?.map((topic, index) => (
              <View key={index} style={styles.topicTag}>
                <Text style={styles.topicText}>#{topic}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      {quiz.description && (
        <View style={[styles.infoCard, {backgroundColor: colors.card}] }>
          <ThemeText style={styles.cardTitle}>📝 Description</ThemeText>
          <ThemeTextSecondary style={styles.descriptionText}>{quiz.description}</ThemeTextSecondary>
        </View>
      )}

      {quiz.instructions && quiz.instructions.length > 0 && (
        <View style={[styles.instructionsCard, {backgroundColor: colors.card}]}>
          <ThemeText style={styles.cardTitle}>📋 Instructions</ThemeText>
          {quiz.instructions.map((instruction, index) => (
            <View key={index} style={styles.instructionItem}>
              <Text style={styles.instructionBullet}>•</Text>
              <ThemeTextSecondary style={styles.instructionText}>{instruction}</ThemeTextSecondary>
            </View>
          ))}
        </View>
      )}

      <View style={[styles.timeCard, {backgroundColor: colors.card}]}>
        <ThemeText style={styles.cardTitle}>⏰ Schedule</ThemeText>
        <View style={styles.timeRow}>
          <Text style={styles.timeLabel}>Start Time:</Text>
          <ThemeText style={styles.timeValue}>{moment(quiz.startTime).format('MMM DD, YYYY - hh:mm A')}</ThemeText>
        </View>
        <View style={styles.timeRow}>
          <Text style={styles.timeLabel}>End Time:</Text>
          <ThemeText style={styles.timeValue}>{moment(quiz.endTime).format('MMM DD, YYYY - hh:mm A')}</ThemeText>
        </View>
      </View>

      {showJoinButton ? (
        <TouchableOpacity style={[styles.startButton, { backgroundColor: '#10b981' }]} onPress={joinQuiz}>
          <Text style={styles.startButtonText}>🚀 Join Quiz</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity style={styles.startButton} onPress={startQuiz}>
          <Text style={styles.startButtonText}>🚀 Start Quiz</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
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
  },
  loadingText: {
    fontSize: 16
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#ef4444',
  },
  headerWrapper: {
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 8,
    borderRadius: 16,
    overflow: "hidden", // ensures gradient respects border radius
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  headerGradient: {
    paddingVertical: 20,
    paddingHorizontal: 16
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    fontWeight: "400",
    lineHeight: 20,
  },
  infoCard: {
    margin: 16,
    marginTop: 0,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 16,
    color: '#64748b',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  topicsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  topicTag: {
    backgroundColor: '#eff6ff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  topicText: {
    fontSize: 12,
    color: '#3b82f6',
    fontWeight: '600',
  },
  instructionsCard: {
    margin: 16,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  instructionItem: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  instructionBullet: {
    fontSize: 16,
    color: '#3b82f6',
    marginRight: 8,
    fontWeight: '600',
  },
  instructionText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  timeCard: {
    margin: 16,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  timeLabel: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500',
  },
  timeValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  startButton: {
    backgroundColor: '#10b981',
    margin: 16,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  startButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#ffffff',
  },
  descriptionText: {
    fontSize: 14,
    lineHeight: 20,
  },
});

export default QuizDetailPage;







