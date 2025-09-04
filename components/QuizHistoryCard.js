import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import ThemeText from '../components/ThemeText'
import ThemeTextSecondary from '../components/ThemeTextSecondary';

const QuizHistoryCard = ({ quizHistory }) => {
  const navigation = useNavigation();
  const { t } = useLanguage();
  const {colors} = useTheme();

  const handlePress = () => {
    if (!quizHistory?.attemptId) return;
    if(quizHistory.quizType == 'INDIVIDUAL'){
      navigation.navigate("QuizResponse", {attemptId: quizHistory.attemptId, quizTitle: quizHistory.quizTitle})
    }else{
      navigation.navigate('QuizAnalysis', {
      attemptId: quizHistory.attemptId, quizId:quizHistory.quizId, quizTitle: quizHistory.quizTitle
    });
    }
  };

  if (!quizHistory) {
    return (
      <View style={styles.card}>
        <Text style={styles.errorText}>Quiz data not available</Text>
      </View>
    );
  }

  const {
    quizTitle,
    quizType,
    submittedAt,
    correct,
    wrong,
    attempted,
    notAttempted,
    totalScore,
    score,
    duration,
    percentage,
    topics,
  } = quizHistory;

  const submittedDate = submittedAt ? new Date(submittedAt).toLocaleDateString() : '';
  const submittedTime = submittedAt ? new Date(submittedAt).toLocaleTimeString() : '';

  const getScoreColor = () => {
    if (percentage >= 80) return '#16a34a'; // Green
    if (percentage >= 60) return '#c8a364ff'; // Yellow
    return '#b35858ff'; // Red
  };

  const getQuizTypeLabel = () => {
    if (quizType === 'PUBLIC') return '🌐 Public';
    if (quizType === 'PRIVATE_GROUP') return '🔒 Private';
    return '👤 Individual';
  };

  return (
    <TouchableOpacity style={[styles.card, {backgroundColor: colors.card}]} activeOpacity={0.85} onPress={handlePress}>
      {/* Title Row */}
      <View style={styles.headerRow}>
        <ThemeText style={styles.title} numberOfLines={1}>
          {quizTitle || 'Unknown Quiz'}
        </ThemeText>
        <Text style={styles.typeTag}>{getQuizTypeLabel()}</Text>
      </View>

      {/* Score + Percentage */}
      <View style={styles.scoreContainer}>
        <Text style={[styles.scoreText, { color: getScoreColor() }]}>
          {score}/{totalScore}
        </Text>
        <Text style={[styles.percentage, { color: getScoreColor() }]}>
          {Math.round(percentage)}%
        </Text>
      </View>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        <ThemeText style={styles.stat}>✔️ Correct: {correct}</ThemeText>
        <ThemeText style={styles.stat}>❌ Wrong: {wrong}</ThemeText>
        <ThemeText style={styles.stat}>📝 Attempted: {attempted}</ThemeText>
        <ThemeText style={styles.stat}>⭕ Skipped: {notAttempted}</ThemeText>
        <ThemeText style={styles.stat}>⏱ Duration: {duration}s</ThemeText>
      </View>

      {/* Topics */}
      {topics && topics.length > 0 && (
        <View style={styles.topicContainer}>
          {topics.slice(0, 3).map((topic, idx) => (
            <View key={idx} style={styles.topicTag}>
              <Text style={styles.topicText}>#{topic}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Footer Date */}
      <View style={styles.footerRow}>
        <Text style={styles.dateText}>
          📅 {submittedDate} | 🕒 {submittedTime}
        </Text>
        <Text style={styles.detailsText}>{t('tapToViewDetails') || 'View Details →'}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    width: '100%',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    flex: 1,
    marginRight: 6,
  },
  typeTag: {
    fontSize: 11,
    color: '#7c3aed',
    backgroundColor: '#f3e8ff',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    fontWeight: '600',
  },
  scoreContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  scoreText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  percentage: {
    fontSize: 14,
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 6,
  },
  stat: {
    fontSize: 12,
    width: '50%',
    marginBottom: 2,
  },
  topicContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 6,
  },
  topicTag: {
    backgroundColor: '#e0f2fe',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    marginRight: 4,
    marginBottom: 2,
  },
  topicText: {
    fontSize: 11,
    color: '#0369a1',
    fontWeight: '500',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    paddingTop: 6,
    marginTop: 4,
  },
  dateText: {
    fontSize: 11,
    color: '#6b7280',
  },
  detailsText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#2563eb',
  },
  errorText: {
    fontSize: 14,
    color: '#ef4444',
    textAlign: 'center',
  },
});

export default QuizHistoryCard;
