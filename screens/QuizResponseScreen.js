import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import config from '../utils/config';
import ThemeText from '../components/ThemeText';
import { useTheme } from '../context/ThemeContext';
import ThemeTextSecondary from '../components/ThemeTextSecondary';


const QuizResponseScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { user } = useAuth();
  const { t } = useLanguage();
  const { colors } = useTheme();
  const { attemptId, quizTitle } = route.params;

  const [quizResponse, setQuizResponse] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchQuizResponse();
  }, []);

  const fetchQuizResponse = async () => {
    try {
      const response = await fetch(`${config.BASE_URL}/user/response/${attemptId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${user.token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setQuizResponse(data);
      } else {
        Alert.alert(t('error'), t('failedToLoadResponse'));
        navigation.goBack();
      }
    } catch (error) {
      Alert.alert(t('error'), t('networkError'));
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const getOptionLetter = (index) => String.fromCharCode(65 + index);

  const renderQuestion = (question, index) => {
    const userAnswers = question.userAnswers || [];
    const correctAnswers = question.correctAnswers || [];
    const isCorrect = question.correct;

    return (
      <View key={question.questionId} style={[styles.questionCard, {backgroundColor: colors.card}]}>
        <View style={styles.questionHeader}>
          <ThemeText style={styles.questionNumber}>Question {index + 1}</ThemeText>
          <View style={[styles.resultBadge, isCorrect ? styles.correctBadge : styles.incorrectBadge, colors.isDark? {backgroundColor: colors.box}: null]}>
            <Ionicons 
              name={isCorrect ? "checkmark-circle" : "close-circle"} 
              size={16} 
              color="white" 
            />
            <Text style={styles.resultText}>
              {isCorrect ? t('correct') : t('incorrect')}
            </Text>
          </View>
        </View>

        <ThemeText style={styles.questionPrompt}>{question.questionText}</ThemeText>

        <View style={styles.optionsContainer}>
          {question.options?.map((option, optionIndex) => {
            const isUserAnswer = userAnswers.includes(optionIndex);
            const isCorrectAnswer = correctAnswers.includes(optionIndex);
            
            let optionStyle = [styles.optionDefault, {backgroundColor: colors.box}];
            if (isCorrectAnswer) {
              optionStyle = styles.optionCorrect;
            } else if (isUserAnswer && !isCorrectAnswer) {
              optionStyle = styles.optionIncorrect;
            }

            return (
              <View key={optionIndex} style={[styles.optionContainer, optionStyle]}>
                <View style={styles.optionContent}>
                  <View style={[styles.optionBubble, optionStyle]}>
                    <Text style={[styles.optionLetter, 
                      isCorrectAnswer || isUserAnswer ? styles.optionLetterSelected : {color: colors.text}
                    ]}>
                      {getOptionLetter(optionIndex)}
                    </Text>
                  </View>
                  <Text style={[styles.optionText,
                    isCorrectAnswer || isUserAnswer ? styles.optionTextSelected : {color: colors.text}
                  ]}>
                    {option}
                  </Text>
                  <View style={styles.optionIcons}>
                    {isUserAnswer && (
                      <Ionicons name="person" size={16} color="#6b7280" />
                    )}
                    {isCorrectAnswer && (
                      <Ionicons name="checkmark" size={16} color="#10b981" />
                    )}
                  </View>
                </View>
              </View>
            );
          })}
        </View>

        {question.explanation && (
          <View style={[styles.explanationContainer, colors.isDark?{backgroundColor:colors.box}:null ]}>
            <Text style={[styles.explanationTitle, colors.isDark?{color:colors.text}:null]}>
              <Ionicons name="bulb" size={16} color="#f59e0b" /> {t('explanation')}
            </Text>
            <Text style={[styles.explanationText, colors.isDark?{color:colors.text}:null]}>{question.explanation}</Text>
          </View>
        )}
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ThemeText style={styles.loadingText}>{t('loadingResponse')}</ThemeText>
      </View>
    );
  }

  if (!quizResponse) {
    return (
      <View style={styles.errorContainer}>
        <ThemeText style={styles.errorText}>{t('noResponseData')}</ThemeText>
      </View>
    );
  }

  const headerBackGround = colors.isDark? colors.box:"#6762b5ff";

  return (
    <View style={styles.container}>
      <View style={[styles.titleHeader, {backgroundColor: headerBackGround}]}>
        <Text style={styles.quizTitle} numberOfLines={1}>{quizTitle}</Text>
      </View>

      {/* Questions */}
      <ScrollView style={styles.questionsContainer} showsVerticalScrollIndicator={false}>
        {quizResponse.questions?.map((question, index) => renderQuestion(question, index))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  titleHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#6762b5ff",       // Indigo for a rich look
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 8,
    borderRadius: 12,
    paddingVertical: 14,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  quizTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#ffffff",                // White text for contrast
    textAlign: "center",
    letterSpacing: 0.5,
  },
  questionsContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  questionCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 }
  },
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12
  },
  questionNumber: {
    fontSize: 16,
    fontWeight: '600'
  },
  resultBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12
  },
  correctBadge: {
    backgroundColor: '#10b981'
  },
  incorrectBadge: {
    backgroundColor: '#ef4444'
  },
  resultText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4
  },
  questionPrompt: {
    fontSize: 16,
    marginBottom: 16,
    lineHeight: 24
  },
  optionsContainer: {
    marginBottom: 16
  },
  optionContainer: {
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1
  },
  optionDefault: {
    borderColor: '#e5e7eb'
  },
  optionCorrect: {
    backgroundColor: '#ecfdf5',
    borderColor: '#10b981'
  },
  optionIncorrect: {
    backgroundColor: '#fef2f2',
    borderColor: '#ef4444'
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12
  },
  optionBubble: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 1
  },
  optionLetter: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280'
  },
  optionLetterSelected: {
    color: 'white'
  },
  optionText: {
    flex: 1,
    fontSize: 14,
    color: '#374151',
    lineHeight: 20
  },
  optionTextSelected: {
    fontWeight: '500'
  },
  optionIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  explanationContainer: {
    backgroundColor: '#fffbeb',
    borderRadius: 8,
    padding: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#f59e0b'
  },
  explanationTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#92400e',
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center'
  },
  explanationText: {
    fontSize: 14,
    color: '#78350f',
    lineHeight: 20
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    textAlign: 'center'
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20
  },
  errorText: {
    fontSize: 16,
    color: '#ef4444',
    textAlign: 'center'
  }
});

export default QuizResponseScreen;
