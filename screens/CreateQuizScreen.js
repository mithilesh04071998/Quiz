import React, { useState, useEffect } from 'react';
import { SafeAreaView, Alert, Text, Platform, View, TouchableOpacity, StatusBar } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import CreateQuizForm from '../components/CreateQuizForm';
import config from '../utils/config';
import ThemeText from '../components/ThemeText';

export default function CreateQuizScreen() {
  const navigation = useNavigation();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [availableTags, setAvailableTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [groups, setGroups] = useState([]);

  useEffect(() => {
    fetchAllTags();
    fetchGroups();
  }, []);

  const fetchAllTags = async () => {
    try {
      const response = await fetch(`${config.BASE_URL}/questions/allTags`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${user.token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const tags = await response.json();
        setAvailableTags(tags);
      } else {
        console.error('Failed to fetch tags');
        // Fallback to default tags if API fails
        setAvailableTags(['History', 'Geography', 'Political Science', 'Physics', 'Chemistory', 'Current Affairs']);
      }
    } catch (error) {
      console.error('Error fetching tags:', error);
      // Fallback to default tags if API fails
      setAvailableTags(['Java', 'React', 'JavaScript', 'Python', 'Node.js', 'SQL']);
    } finally {
      setLoading(false);
    }
  };

  const fetchGroups = async () => {
    try {
      console.log('Fetching groups...');
      const response = await fetch(`${config.BASE_URL}/quiz/groups/my`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${user.token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('Groups response status:', response.status);
      if (response.ok) {
        const groupsData = await response.json();
        console.log('Groups fetched:', groupsData);
        setGroups(groupsData);
      } else {
        console.log('Failed to fetch groups, status:', response.status);
      }
    } catch (error) {
      console.error('Error fetching groups:', error);
      setGroups([]);
    }
  };

  const handleCreateQuiz = async (formData) => {
    try {
      // Simple local datetime formatting without UTC conversion
      const formatLocalDateTime = (date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const seconds = String(date.getSeconds()).padStart(2, '0');
        
        return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
      };

      const createQuizRequest = {
        title: formData.title,
        language: formData.language,
        description: formData.description,
        instructions: formData.instructions,
        topics: formData.topics,
        inviteCode: formData.inviteCode,
        groupId: formData.groupId,
        totalQuestions: formData.totalQuestions,
        singleChoiceCount: formData.singleChoiceCount,
        multiChoiceCount: formData.multiChoiceCount,
        correctMarks: formData.correctMarks,
        wrongMarks: formData.wrongMarks,
        durationSeconds: formData.durationSeconds,
        startTime: formatLocalDateTime(formData.startTime),
        endTime: formatLocalDateTime(formData.endTime),
        accessType: formData.accessType
      };

      let response;

      // If there's a question file, use FormData
      if (formData.questionFile) {
        const formDataWithFile = new FormData();
        formDataWithFile.append('quizData', JSON.stringify(createQuizRequest));
        formDataWithFile.append('questionFile', {
          uri: formData.questionFile.uri,
          name: formData.questionFile.name,
          type: formData.questionFile.mimeType || 'application/octet-stream'
        });
        response = await fetch(`${config.BASE_URL}/quiz/create`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${user.token}`,
          },
          body: formDataWithFile
        });
      } else {
        console.log("input request for quiz")
        console.log(createQuizRequest)
        response = await fetch(`${config.BASE_URL}/quiz/create`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${user.token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(createQuizRequest)
        });
      }

      if (response.ok) {
        
        if (Platform.OS === 'web') {
          // For web, use window.alert and immediate navigation
          window.alert(t('quizCreatedSuccessfully'));
          navigation.reset({
            index: 0,
            routes: [{ name: 'Home' }],
          });
        } else {
          // For mobile, use Alert.alert
          Alert.alert(
            t('success'),
            t('quizCreatedSuccessfully'),
            [
              {
                text: t('ok'),
                onPress: () => navigation.navigate('Home')
              }
            ]
          );
        }
      } else {
        const errorText = await response.text();
        Alert.alert(t('error'), `${t('failedToCreateQuiz')}: ${errorText}`);
      }
    } catch (error) {
      console.error('Error creating quiz:', error);
      Alert.alert(t('error'), t('networkErrorCreatingQuiz'));
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ThemeText>{t('loading')}</ThemeText>
      </SafeAreaView>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <StatusBar barStyle="light-content" backgroundColor="#667eea" />
      
      {/* Custom Header */}
      <LinearGradient colors={['#667eea', '#764ba2']} style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity 
            style={styles.backButton} 
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="white" />
          </TouchableOpacity>
          
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>🎯{t('createQuiz')}</Text>
            <Text style={styles.headerSubtitle}>Design engaging quizzes for your audience</Text>
          </View>
          
          <View style={styles.headerRight} />
        </View>
      </LinearGradient>

      <CreateQuizForm 
        availableTags={availableTags} 
        groups={groups}
        onSubmit={handleCreateQuiz}
      />
    </View>
  );
}

const styles = {
  header: {
    paddingTop: Platform.OS === 'ios' ? 50 : 25,
    paddingBottom: 15,
    paddingHorizontal: 20,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    padding: 8,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    fontWeight: '400',
  },
  headerRight: {
    width: 40, // Same width as back button for balance
  },
};


