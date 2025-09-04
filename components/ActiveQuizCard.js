// ActivetQuizCard.js
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import moment from 'moment';

const ActivetQuizCard = ({ quiz, user }) => {
  const navigation = useNavigation();

  const isExpired = quiz.expired || moment().isAfter(moment(quiz.endTime));
  const isStarted = moment().isAfter(moment(quiz.startTime)) && !isExpired;
  const isCompleted = quiz.completed || isExpired;

  const handlePress = () => {
    if (isStarted && !isCompleted) {
      navigation.navigate('QuizDetailPage', { quizId: quiz.id, showJoinButton: true });
    }
  };

  const getStatusColor = () => {
    if (isCompleted) return '#f3f4f6';
    if (isStarted) return '#ecfdf5';
    return '#eff6ff';
  };

  const getStatusLabel = () => {
    if (isCompleted) return 'Completed';
    if (isStarted) return 'Active - Join Now!';
    return 'Upcoming';
  };

  const getAccessTypeLabel = () => {
    switch (quiz.accessType) {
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
      <Text style={styles.title} numberOfLines={2}>{quiz.title}</Text>

      {/* Topics */}
      <View style={styles.topicContainer}>
        {quiz.topics?.slice(0, 2).map((topic, idx) => (
          <View key={idx} style={styles.topicTag}>
            <Text style={styles.topicText}>#{topic}</Text>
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
          <Text style={styles.timeValue}>{formatDateTime(quiz.startTime)}</Text>
        </View>
        <View style={styles.timeItem}>
          <Text style={styles.timeLabel}>⏰ End:</Text>
          <Text style={styles.timeValue}>{formatDateTime(quiz.endTime)}</Text>
        </View>
      </View>

      {/* Status */}
      <Text style={[styles.status, isCompleted ? styles.completedStatus : isStarted ? styles.activeStatus : styles.upcomingStatus]}>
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
  title: { fontSize: 14, fontWeight: 'bold', color: '#1e293b', marginBottom: 8, height: 32 },
  topicContainer: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
  topicTag: { backgroundColor: '#e0e7ff', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 8, marginRight: 4, marginBottom: 2 },
  topicText: { fontSize: 10, color: '#3730a3', fontWeight: '500' },
  accessTypeContainer: { marginBottom: 8 },
  accessTypeText: { fontSize: 11, fontWeight: '600', color: '#7c3aed', backgroundColor: '#f3e8ff', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, alignSelf: 'flex-start' },
  timeContainer: { marginBottom: 8 },
  timeItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 },
  timeLabel: { fontSize: 10, color: '#64748b', fontWeight: '500' },
  timeValue: { fontSize: 10, color: '#374151', fontWeight: '600' },
  status: { fontSize: 11, fontWeight: 'bold', marginTop: 6, textAlign: 'center', paddingVertical: 4, borderRadius: 6 },
  completedStatus: { color: '#6b7280', backgroundColor: '#f3f4f6' },
  activeStatus: { color: '#059669', backgroundColor: '#ecfdf5' },
  upcomingStatus: { color: '#2563eb', backgroundColor: '#eff6ff' },
});

export default ActivetQuizCard;
