import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const QuizPerformanceList = ({ data }) => (
  <View style={styles.container}>
    {data.map((item, idx) => {
      const scorePercentage = item.total > 0 ? Math.round((item.correct / item.total) * 100) : 0;
      const submittedDate = new Date(item.submittedAt).toLocaleDateString();
      
      return (
        <View key={idx} style={styles.card}>
          <Text style={styles.title}>{item.quizTitle}</Text>
          <Text>Score: {item.correct}/{item.total} ({scorePercentage}%)</Text>
          <Text>Date: {submittedDate}</Text>
        </View>
      );
    })}
  </View>
);

const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    elevation: 1,
  },
  title: {
    fontWeight: 'bold',
    fontSize: 16,
    color: '#1f2937',
  },
});

export default QuizPerformanceList;
