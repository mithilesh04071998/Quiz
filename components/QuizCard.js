import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import moment from 'moment';
import { useNavigation } from '@react-navigation/native';

const screenWidth = Dimensions.get('window').width;

const QuizCard = ({ quiz, user }) => {
  const navigation = useNavigation();

  const isExpired = quiz.expired || moment().isAfter(moment(quiz.endTime));
  const isStarted = moment().isAfter(moment(quiz.startTime)) && !isExpired;
  const isCompleted = quiz.completed || isExpired;

  const handlePress = () => {
    // For quizzes created by the current user
    if (quiz.adminId == user?.id) {
      console.log('QuizCard: quiz.adminId === user?.id', quiz.adminId, user?.id);
      if (isCompleted) {
        // Completed quiz - show creator analysis
        navigation.navigate('QuizCreatorAnalysis', { quizId: quiz.id, quizData: quiz });
      } else if (isStarted && !isCompleted) {
        // In-progress quiz - show creator analysis
        navigation.navigate('QuizCreatorAnalysis', { quizId: quiz.id, quizData: quiz });
      } else if (!isStarted && !isCompleted) {
        // Not started quiz - allow editing
        navigation.navigate('EditQuiz', { quizId: quiz.id });
      }
    } else {
      // For quizzes not created by the current user, show quiz details
      if (isStarted && !isCompleted) {
        navigation.navigate('QuizDetailPage', { quizId: quiz.id, showJoinButton: true });
      }
    }
  };

  const getStatusColor = () => {
    if (isCompleted) return '#fef2f2';
    if (isStarted) return '#ecfdf5';
    return '#eff6ff';
  };

  const getStatusLabel = () => {
    // If this is the creator's quiz, show creator-specific labels
    if (quiz.adminId === user?.id) {
      if (isCompleted) return 'Completed - View Analysis';
      if (isStarted) return 'In Progress - View Analysis';
      return 'Not Started - Edit Quiz';
    }
    
    // For other users, show participant labels
    if (isCompleted) return 'Completed';
    if (isStarted) return 'Active - Join Now!';
    return 'Upcoming';
  };

  const getAccessTypeLabel = () => {
    switch (quiz.accessType) {
      case 'INDIVIDUAL':
        return '👤 Individual';
      case 'PRIVATE_GROUP':
        return '🔒 Private Group';
      case 'PUBLIC':
        return '🌐 Public';
      default:
        return '👤 Individual';
    }
  };

  const formatDateTime = (dateTime) => {
    return moment(dateTime).format('MMM DD, HH:mm');
  };

  return (
    <TouchableOpacity 
      onPress={handlePress} 
      style={[styles.card, { backgroundColor: getStatusColor() }]}
      activeOpacity={0.7}
    >
      <Text style={styles.title} numberOfLines={2}>{quiz.title}</Text>

      <View style={styles.topicContainer}>
        {quiz.topics?.slice(0, 2).map((topic, idx) => (
          <View key={idx} style={styles.topicTag}>
            <Text style={styles.topicText}>#{topic}</Text>
          </View>
        ))}
      </View>

      {/* Access Type */}
      <View style={styles.accessTypeContainer}>
        <Text style={styles.accessTypeText}>
          {getAccessTypeLabel()}
        </Text>
      </View>

      {/* Time Information */}
      <View style={styles.timeContainer}>
        <View style={styles.timeItem}>
          <Text style={styles.timeLabel}>🕐 Start:</Text>
          <Text style={styles.timeValue}>{formatDateTime(quiz.startTime)}</Text>
        </View>
        <View style={styles.timeItem}>
          <Text style={styles.timeLabel}>⏰ End:</Text>
          <Text style={styles.timeValue}>{formatDateTime(quiz.endTime)}</Text>
        </View>
      </View>

      <Text style={[
        styles.status,
        quiz.adminId === user?.id && isCompleted && styles.completedStatus,
        quiz.adminId === user?.id && isStarted && !isCompleted && styles.inProgressStatus,
        quiz.adminId === user?.id && !isStarted && !isCompleted && styles.editStatus,
        (!isStarted || isCompleted) && quiz.adminId !== user?.id && styles.disabledStatus
      ]}>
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
  title: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 8,
    height: 32,
  },
  topicContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
    minHeight: 20,
  },
  topicTag: {
    backgroundColor: '#e0e7ff',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    marginRight: 4,
    marginBottom: 2,
  },
  topicText: {
    fontSize: 10,
    color: '#3730a3',
    fontWeight: '500',
  },
  accessTypeContainer: {
    marginBottom: 8,
  },
  accessTypeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#7c3aed',
    backgroundColor: '#f3e8ff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  timeContainer: {
    marginBottom: 8,
  },
  timeItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  timeLabel: {
    fontSize: 10,
    color: '#64748b',
    fontWeight: '500',
  },
  timeValue: {
    fontSize: 10,
    color: '#374151',
    fontWeight: '600',
  },
  label: {
    fontSize: 11,
    color: '#64748b',
    marginBottom: 2,
  },
  value: {
    fontWeight: '600',
    color: '#374151',
  },
  status: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#059669',
    marginTop: 6,
    textAlign: 'center',
    paddingVertical: 4,
    backgroundColor: '#d1fae5',
    borderRadius: 6,
  },
  disabledStatus: {
    color: '#6b7280',
    backgroundColor: '#f3f4f6',
  },
  completedStatus: {
    color: '#dc2626',
    backgroundColor: '#fef2f2',
    borderColor: '#fecaca',
    borderWidth: 1,
  },
  inProgressStatus: {
    color: '#059669',
    backgroundColor: '#ecfdf5',
    borderColor: '#a7f3d0',
    borderWidth: 1,
  },
  editStatus: {
    color: '#2563eb',
    backgroundColor: '#eff6ff',
    borderColor: '#bfdbfe',
    borderWidth: 1,
  },
});

export default QuizCard;
