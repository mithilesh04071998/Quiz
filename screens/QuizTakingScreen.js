import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  Alert,
  Platform
} from 'react-native';
import { LinearGradient } from "expo-linear-gradient";
import { useRoute, useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import config from '../utils/config';
import ThemeTextSecondary from '../components/ThemeTextSecondary';
import ThemeText from '../components/ThemeText';
import { useTheme } from '../context/ThemeContext';


const QuizTakingScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { user } = useAuth();
  const { quizId } = route.params;
  const {colors} = useTheme();

  const [quizData, setQuizData] = useState(null);
  const [answers, setAnswers] = useState({});
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [quizStartTime, setQuizStartTime] = useState(null);

  useEffect(() => {
    startQuiz();
  }, []);

  useEffect(() => {
    if (timeRemaining > 0) {
      const timer = setTimeout(() => {
        setTimeRemaining(timeRemaining - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (timeRemaining === 0 && quizData) {
      handleAutoSubmit();
    }
  }, [timeRemaining]);

  const startQuiz = async () => {
    try {
      const response = await fetch(`${config.BASE_URL}/quiz/start/${quizId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${user.token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setQuizData(data);
        setQuizStartTime(new Date().toISOString());
        
        // Calculate actual time remaining until quiz ends
        const currentTime = new Date();
        const quizEndTime = new Date(data.scheduleEndTime);
        
        // Time left = end time - current time (in seconds)
        const timeLeftInMs = quizEndTime.getTime() - currentTime.getTime();
        const timeLeft = Math.max(0, Math.floor(timeLeftInMs / 1000));
        
        setTimeRemaining(timeLeft);
        
        // Initialize answers object
        const initialAnswers = {};
        data.questions.forEach(q => {
          initialAnswers[q.id] = q.type === 'MCQ_MULTIPLE' ? [] : null;
        });
        setAnswers(initialAnswers);
      } else {
        Alert.alert('Error', 'Failed to start quiz');
        navigation.goBack();
      }
    } catch (error) {
      Alert.alert('Error', 'Network error occurred');
      navigation.goBack();
    }
  };

  const handleAnswerSelect = (questionId, optionIndex, questionType) => {
    setAnswers(prev => {
      if (questionType === 'MCQ_MULTIPLE') {
        const currentAnswers = prev[questionId] || [];
        const newAnswers = currentAnswers.includes(optionIndex)
          ? currentAnswers.filter(idx => idx !== optionIndex)
          : [...currentAnswers, optionIndex];
        
        return { ...prev, [questionId]: newAnswers };
      } else {
        return { ...prev, [questionId]: optionIndex };
      }
    });
  };

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const handleAutoSubmit = () => {
    if (Platform.OS === 'web') {
      const shouldSubmit = window.confirm('Time Up! Quiz time has ended. Your answers will be submitted automatically.');
      if (shouldSubmit) {
        submitQuiz();
      }
    } else {
      Alert.alert(
        'Time Up!',
        'Quiz time has ended. Your answers will be submitted automatically.',
        [{ text: 'OK', onPress: submitQuiz }]
      );
    }
  };

  const submitQuiz = async () => {
    if (isSubmitting) return;
    
    setIsSubmitting(true);
    try {
      const formatLocalDateTime = (date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const seconds = String(date.getSeconds()).padStart(2, '0');
        
        return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
      };

      const submissionData = {
        quizId: quizData.quizId,
        startedAt: formatLocalDateTime(new Date(quizStartTime)),
        answers: Object.entries(answers).map(([questionId, answer]) => ({
          questionId: parseInt(questionId),
          userAnswerIndexes: Array.isArray(answer) 
            ? answer // Keep 0-based indexing
            : (answer !== null ? [answer] : []),
          subjectiveAnswer: null
        }))
      };

      const response = await fetch(`${config.BASE_URL}/quiz/submit`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${user.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(submissionData)
      });

      if (response.ok) {
        const result = await response.json();
        if (Platform.OS === 'web') {
          window.alert('Your quiz has been submitted successfully.');
          navigation.navigate('QuizListPage');
        } else {
          Alert.alert(
            'Quiz Submitted!',
            `Your quiz has been submitted successfully.`,
            [{ text: 'OK', onPress: () => navigation.navigate('QuizListPage') }]
          );
        }
      } else {
        const errorText = await response.text();
        if (Platform.OS === 'web') {
          window.alert(`Failed to submit quiz: ${errorText}`);
        } else {
          Alert.alert('Error', `Failed to submit quiz: ${errorText}`);
        }
      }
    } catch (error) {
      if (Platform.OS === 'web') {
        window.alert('Network error occurred while submitting');
      } else {
        Alert.alert('Error', 'Network error occurred while submitting');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmSubmit = () => {
    const answeredCount = Object.values(answers).filter(answer => 
      Array.isArray(answer) ? answer.length > 0 : answer !== null
    ).length;
    
    const message = `You have answered ${answeredCount} out of ${quizData?.questions?.length || 0} questions. Are you sure you want to submit?`;
    
    if (Platform.OS === 'web') {
      const shouldSubmit = window.confirm(message);
      if (shouldSubmit) {
        submitQuiz();
      }
    } else {
      Alert.alert(
        'Submit Quiz',
        message,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Submit', onPress: submitQuiz }
        ]
      );
    }
  };

  if (!quizData) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Starting Quiz...</Text>
      </View>
    );
  }

  const currentQuestion = quizData.questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / quizData.questions.length) * 100;

  return (
    <View style={styles.container}>
      <View style={styles.headerWrapper}>
        <LinearGradient
          colors={colors.isDark?[colors.card, colors.box]: ['white', 'white']}
          style={styles.headerGradient}
        >
          
            {/* Row 1: Title */}
            <View style={styles.headerTop}>
              <ThemeText style={styles.quizTitle} numberOfLines={1}>
                {quizData.title}
              </ThemeText>
            </View>

            {/* Row 2: Questions + Timer */}
            <View style={styles.headerBottom}>
              <ThemeText style={styles.progressText}>
                Total Questions: {quizData.questions.length}
              </ThemeText>

              <View
                style={[
                  styles.timerContainer,
                  timeRemaining < 300 && styles.timerWarning,
                ]}
              >
                <Text style={styles.timerIcon}>⏰</Text>
                <Text
                  style={[
                    styles.timerText,
                    timeRemaining < 300 && styles.timerTextWarning,
                  ]}
                >
                  {formatTime(timeRemaining)}
                </Text>
              </View>
            </View>
          
        </LinearGradient>
      </View>

      {/* All Questions in Scrollable View */}
      <ScrollView style={styles.questionsContainer} showsVerticalScrollIndicator={false}>
        {quizData.questions.map((question, index) => (
          <View key={question.id} style={[styles.questionCard, {backgroundColor: colors.card}]}>
            <View style={styles.questionHeader}>
              <Text style={styles.questionNumber}>Question {index + 1}</Text>
              <View style={styles.questionTypeBadge}>
                <Text style={styles.questionTypeText}>
                  {question.type === 'MCQ_SINGLE' ? 'Single Choice' : 'Multiple Choice'}
                </Text>
              </View>
            </View>
            
            <ThemeText style={styles.questionPrompt}>{question.prompt}</ThemeText>
            
            <View style={styles.optionsContainer}>
              {question.choices?.map((option, optionIndex) => {
                const isSelected = question.type === 'MCQ_MULTIPLE'
                  ? (answers[question.id] || []).includes(optionIndex)
                  : answers[question.id] === optionIndex;
                  
                return (
                  <TouchableOpacity
                    key={optionIndex}
                    style={[styles.optionButton,{backgroundColor: colors.box}, isSelected && styles.optionSelected]}
                    onPress={() => handleAnswerSelect(question.id, optionIndex, question.type)}
                  >
                    <View style={styles.optionContent}>
                      <View style={[styles.optionBubble, isSelected && styles.optionBubbleSelected]}>
                        <Text style={[styles.optionNumber, isSelected && styles.optionNumberSelected]}>
                          {String.fromCharCode(65 + optionIndex)}
                        </Text>
                      </View>
                      <ThemeText style={[styles.optionText, isSelected && styles.optionTextSelected]}>
                        {option}
                      </ThemeText>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Submit Button */}
        <TouchableOpacity
          style={[styles.submitButton, isSubmitting && styles.submitButtonDisabled]}
          onPress={confirmSubmit}
          disabled={isSubmitting}
        >
          <Text style={styles.submitButtonText}>
            {isSubmitting ? 'Submitting...' : '🚀 Submit Quiz'}
          </Text>
        </TouchableOpacity>
    </View>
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
    backgroundColor: '#f8fafc',
  },
  loadingText: {
    fontSize: 18,
    color: '#64748b',
    fontWeight: '500',
  },
  headerWrapper: {
    marginHorizontal: 12,
    marginTop: 12,
    borderRadius: 16,
    overflow: "hidden",
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },

  headerGradient: {
    paddingVertical: 18,
    paddingHorizontal: 16,
  },
  header: {
  paddingVertical: 16,
  paddingHorizontal: 20,
  borderBottomLeftRadius: 16,
  borderBottomRightRadius: 16,
  elevation: 4,
},

headerTop: {
  alignItems: "center",
  marginBottom: 10,
},
  quizTitle: {
  fontSize: 22,
  fontWeight: "800",
  textAlign: "center",
},

headerBottom: {
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
},

progressText: {
  fontSize: 14,
  fontWeight: "500",
},

timerContainer: {
  flexDirection: "row",
  alignItems: "center",
  backgroundColor: "rgba(20, 13, 13, 0.15)",
  paddingVertical: 4,
  paddingHorizontal: 10,
  borderRadius: 20,
},

timerIcon: {
  marginRight: 6,
  fontSize: 16,
  color: "#fff",
},

timerText: {
  fontSize: 14,
  fontWeight: "600",
  color: "#fff",
},

timerWarning: {
  backgroundColor: "rgba(220,38,38,0.3)",
},

timerTextWarning: {
  color: "#fecaca",
},
  questionsContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  questionCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  questionNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#3b82f6',
  },
  questionTypeBadge: {
    backgroundColor: '#eff6ff',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  questionTypeText: {
    fontSize: 12,
    color: '#3b82f6',
    fontWeight: '500',
  },
  questionPrompt: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 20,
    fontWeight: '500',
  },
  optionsContainer: {
    gap: 12,
  },
  optionButton: {
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: '#e2e8f0',
  },
  optionSelected: {
    backgroundColor: '#eff6ff',
    borderColor: '#3b82f6',
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionBubble: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#e2e8f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  optionBubbleSelected: {
    backgroundColor: '#3b82f6',
  },
  optionNumber: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#64748b',
  },
  optionNumberSelected: {
    color: '#ffffff',
  },
  optionText: {
    fontSize: 15,
    flex: 1,
    lineHeight: 20,
  },
  optionTextSelected: {
    color: '#1e293b',
    fontWeight: '500',
  },
  bottomContainer: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  submitButton: {
    backgroundColor: '#10b981',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  submitButtonDisabled: {
    backgroundColor: '#9ca3af',
    shadowOpacity: 0,
    elevation: 0,
  },
  submitButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default QuizTakingScreen;




























