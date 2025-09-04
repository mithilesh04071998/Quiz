// CreatorQuizCard.js
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import moment from 'moment';
import ThemeText from '../components/ThemeText';
import { useTheme } from '../context/ThemeContext';
import ThemeTextSecondary from './ThemeTextSecondary';

const CreatorQuizCard = ({ quiz, user }) => {
  const navigation = useNavigation();
  const {colors} = useTheme();

  const isExpired = quiz.expired || moment().isAfter(moment(quiz.endTime));
  const isStarted = moment().isAfter(moment(quiz.startTime)) && !isExpired;
  const isCompleted = quiz.completed || isExpired;

  const handlePress = () => {
    if (isCompleted || isStarted) {
      if(quiz.quizAccess!= 'INDIVIDUAL'){
        navigation.navigate('QuizCreatorAnalysis', { quizId: quiz.id, isActive: isStarted});
      }else{
        alert("It is individual quiz.Creator analysis is supported for private group and public quiz only.");
      }
    } else {
      navigation.navigate('EditQuiz', { quizId: quiz.id });
    }
  };

  const getStatusColor = () => {
    if (isCompleted) return colors.completedColor;
    if (isStarted) return colors.activeColor;
    return colors.upcomingColor;
  };

  const getStatusLabel = () => {
    if (isCompleted) return 'Completed - View Analysis';
    if (isStarted) return 'In Progress - View Analysis';
    return 'Not Started - Edit Quiz';
  };

  const getAccessTypeLabel = () => {
    console.log(quiz);
    switch (quiz.quizAccess) {
      case 'INDIVIDUAL': return '👤 Individual';
      case 'PRIVATE_GROUP': return '🔒 Private Group';
      case 'PUBLIC': return '🌐 Public';
      default: return '👤 Individual';
    }
  };

  const formatDateTime = (dateTime) => moment(dateTime).format('MMM DD, HH:mm');

  return (
    <TouchableOpacity 
      onPress={handlePress} 
      style={[styles.card, { backgroundColor: getStatusColor() }]}
      activeOpacity={0.7}
    >
      <ThemeText style={styles.title} numberOfLines={2}>{quiz.title}</ThemeText>

      {/* Topics */}
      <View style={styles.topicContainer}>
        {quiz.topics?.slice(0, 2).map((topic, idx) => (
          <View key={idx} style={styles.topicTag}>
            <ThemeTextSecondary style={styles.topicText}>#{topic}</ThemeTextSecondary>
          </View>
        ))}
      </View>

      {/* Access Type */}
      <View style={styles.accessTypeContainer}>
        <Text style={styles.accessTypeText}>{getAccessTypeLabel()}</Text>
      </View>

      {/* Start/End Times */}
      <View style={styles.timeContainer}>
        <View style={styles.timeItem}>
          <Text style={styles.timeLabel}>🕐 Start:</Text>
          <ThemeTextSecondary style={styles.timeValue}>{formatDateTime(quiz.startTime)}</ThemeTextSecondary>
        </View>
        <View style={styles.timeItem}>
          <Text style={styles.timeLabel}>⏰ End:</Text>
          <ThemeTextSecondary style={styles.timeValue}>{formatDateTime(quiz.endTime)}</ThemeTextSecondary>
        </View>
      </View>

      {/* Status */}
      <Text style={[styles.status, isCompleted ? styles.completedStatus : isStarted ? styles.inProgressStatus : styles.editStatus]}>
        {getStatusLabel()}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    minHeight: 180,
    flex: 1,
    maxWidth: '48%',
  },
  title: { fontSize: 14, fontWeight: 'bold', marginBottom: 8, height: 32 },
  topicContainer: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
  topicTag: { backgroundColor: '#e0e7ff', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 8, marginRight: 4, marginBottom: 2 },
  topicText: { fontSize: 10, color: '#3730a3', fontWeight: '500' },
  accessTypeContainer: { marginBottom: 8 },
  accessTypeText: { fontSize: 11, fontWeight: '600', color: '#7c3aed', backgroundColor: '#f3e8ff', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, alignSelf: 'flex-start' },
  timeContainer: { marginBottom: 8 },
  timeItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 },
  timeLabel: { fontSize: 10, color: '#64748b', fontWeight: '500' },
  timeValue: { fontSize: 10, fontWeight: '600' },
  status: { fontSize: 11, fontWeight: 'bold', marginTop: 6, textAlign: 'center', paddingVertical: 4, borderRadius: 6 },
  completedStatus: { color: '#ae3838ff', backgroundColor: '#fef2f2', borderColor: '#fecaca', borderWidth: 1 },
  inProgressStatus: { color: '#0ca575ff', backgroundColor: '#ecfdf5', borderColor: '#a7f3d0', borderWidth: 1 },
  editStatus: { color: '#2563eb', backgroundColor: '#eff6ff', borderColor: '#bfdbfe', borderWidth: 1 },
});

export default CreatorQuizCard;
