import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const CreatedQuizCardList = ({ data }) => (
  <View>
    {data.map((quiz, idx) => (
      <View key={idx} style={styles.card}>
        <Text style={styles.title}>{quiz.title}</Text>
        <Text>Created on: {quiz.createdOn}</Text>
        <Text>Type: {quiz.type}</Text>
        <Text>Participants: {quiz.participants}</Text>
      </View>
    ))}
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fefce8',
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
    borderLeftWidth: 5,
    borderLeftColor: '#f59e0b',
  },
  title: {
    fontWeight: 'bold',
    fontSize: 16,
    color: '#92400e',
  },
});

export default CreatedQuizCardList;
