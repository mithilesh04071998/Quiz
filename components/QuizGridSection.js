import React from 'react';
import { View, StyleSheet } from 'react-native';
import QuizCard from './QuizCard';

const QuizGridSection = ({ quizzes, user }) => {
  if (!quizzes || quizzes.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.grid}>
        {quizzes.map((quiz) => (
          <QuizCard key={quiz.id} quiz={quiz} user={user} />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
});

export default QuizGridSection;
