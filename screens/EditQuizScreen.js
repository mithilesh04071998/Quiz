import React, { useState, useEffect } from 'react';
import { SafeAreaView, Alert } from 'react-native';
import { useAuth } from '../context/AuthContext';
import CreateQuizForm from '../components/CreateQuizForm';
import config from '../utils/config';

const EditQuizScreen = ({ route, navigation }) => {
  const { quizId } = route.params;
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [availableTags, setAvailableTags] = useState([]);
  const [groups, setGroups] = useState([]);
  const [quizData, setQuizData] = useState(null);

  useEffect(() => {
    fetchQuizData();
    fetchAllTags();
    fetchGroups();
  }, []);

  const fetchQuizData = async () => {
    try {
      const response = await fetch(`${config.BASE_URL}/quiz/${quizId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${user.token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        
        // Check if user is admin of this quiz
        if (data.adminId !== user.id) {
          Alert.alert('Access Denied', 'You can only edit quizzes you created', [
            { text: 'OK', onPress: () => navigation.goBack() }
          ]);
          return;
        }
        
        // Check if quiz has already started
        const now = new Date();
        const startTime = new Date(data.startTime);
        if (now >= startTime) {
          Alert.alert('Cannot Edit', 'Quiz has already started and cannot be edited', [
            { text: 'OK', onPress: () => navigation.goBack() }
          ]);
          return;
        }
        
        setQuizData(data);
      } else {
        Alert.alert('Error', 'Failed to load quiz data');
        navigation.goBack();
      }
    } catch (error) {
      Alert.alert('Error', 'Network error occurred');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateQuiz = async (formData) => {
    try {
      const updateRequest = {
        ...formData,
        id: quizId
      };

      const response = await fetch(`${config.BASE_URL}/quiz/update/${quizId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${user.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updateRequest)
      });

      if (response.ok) {
        Alert.alert('Success!', 'Quiz updated successfully!', [
          { text: 'OK', onPress: () => navigation.goBack() }
        ]);
      } else {
        Alert.alert('Error', 'Failed to update quiz');
      }
    } catch (error) {
      Alert.alert('Error', 'Network error occurred');
    }
  };

  if (loading || !quizData) {
    return <SafeAreaView style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>Loading quiz data...</Text>
    </SafeAreaView>;
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <CreateQuizForm 
        availableTags={availableTags} 
        groups={groups}
        initialData={quizData}
        onSubmit={handleUpdateQuiz}
        isEditing={true}
      />
    </SafeAreaView>
  );
};

export default EditQuizScreen;



