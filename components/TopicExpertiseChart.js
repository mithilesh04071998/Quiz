import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const TopicExpertiseChart = ({ data }) => (
  <View style={styles.container}>
    {data.map((item, idx) => (
      <View key={idx} style={styles.row}>
        <Text style={styles.topic}>{item.topic}</Text>
        <View style={styles.bar}>
          <View style={[styles.fill, { width: `${item.avgScore}%` }]} />
        </View>
        <Text>{item.avgScore}%</Text>
      </View>
    ))}
  </View>
);

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  topic: {
    width: 80,
    fontWeight: '600',
  },
  bar: {
    flex: 1,
    height: 8,
    backgroundColor: '#ddd',
    borderRadius: 4,
    marginHorizontal: 8,
  },
  fill: {
    height: 8,
    backgroundColor: '#3b82f6',
    borderRadius: 4,
  },
});

export default TopicExpertiseChart;
