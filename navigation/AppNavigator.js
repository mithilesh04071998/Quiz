import React from 'react';
import { Platform, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { defaultHeaderOptions } from '../styles/headerStyles';
import { useLanguage } from '../context/LanguageContext';
import HomeScreen from '../screens/HomeScreen';
import HomeScreenWeb from '../screens/HomeScreenWeb';
import LoginScreen from '../screens/LoginScreen';
import SignupScreen from '../screens/SignupScreen';
import EditQuizScreen from '../screens/EditQuizScreen';
import QuizListPage from '../screens/QuizListPage';
import QuizDetailPage from '../screens/QuizDetailPage';
import CreateQuizScreen from '../screens/CreateQuizScreen';
import GroupManagementScreen from '../screens/GroupManagementScreen';
import MyCreatedQuizzesScreen from '../screens/MyCreatedQuizzesScreen';
import MyAttemptedQuizzesScreen from '../screens/MyAttemptedQuizzesScreen';
import QuizTakingScreen from '../screens/QuizTakingScreen';
import UserProfileScreen from '../screens/UserProfileScreen';
import CreateFeedbackScreen from '../screens/CreateFeedbackScreen';
import CreateQuestionScreen from '../screens/CreateQuestionScreen';
import OTPLoginScreen from '../screens/OTPLoginScreen';
import OTPVerifyScreen from '../screens/OTPVerifyScreen';
import QuizResponseScreen from '../screens/QuizResponseScreen';
import QuizAnalysisScreen from '../screens/QuizAnalysisScreen';
import QuizCreatorAnalysisScreen from '../screens/QuizCreatorAnalysisScreen';
import NotificationListScreen from '../screens/NotificationListScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
   const { t } = useLanguage();
  const HomeComponent = Platform.OS === 'web' ? HomeScreenWeb : HomeScreen;
  
  return (
    <Stack.Navigator initialRouteName="Home">
      <Stack.Screen 
        name="Home" 
        component={HomeComponent}
        options={{
          headerShown: false
        }}
      />
      <Stack.Screen 
        name="Login" 
        component={LoginScreen} 
        options={defaultHeaderOptions}
      />
      <Stack.Screen 
        name="Signup" 
        component={SignupScreen} 
        options={defaultHeaderOptions}
      />
      <Stack.Screen 
        name="OTPLogin" 
        component={OTPLoginScreen} 
        options={defaultHeaderOptions}
      />
      <Stack.Screen 
        name="OTPVerify" 
        component={OTPVerifyScreen} 
        options={defaultHeaderOptions}
      />
      <Stack.Screen 
        name="QuizTaking" 
        component={QuizTakingScreen} 
        options={{ 
          ...defaultHeaderOptions,
          title: 'Taking Quiz', 
          headerLeft: null 
        }} 
      />
      <Stack.Screen 
        name="EditQuiz" 
        component={EditQuizScreen} 
        options={{ 
          ...defaultHeaderOptions,
          title: 'Edit Quiz' 
        }} 
      />
      <Stack.Screen 
        name="QuizListPage" 
        component={QuizListPage} 
        options={{ 
          ...defaultHeaderOptions,
          title: t('quizDashboard') 
        }} 
      />
      <Stack.Screen 
        name="MyCreatedQuizzes" 
        component={MyCreatedQuizzesScreen} 
        options={{ 
          ...defaultHeaderOptions,
          title: t('myCreatedQuizzes') 
        }} 
      />
      <Stack.Screen 
        name="MyAttemptedQuizzes" 
        component={MyAttemptedQuizzesScreen} 
        options={{ 
          ...defaultHeaderOptions,
          title: t('myAttempt') 
        }} 
      />
      <Stack.Screen 
        name="QuizDetailPage" 
        component={QuizDetailPage} 
        options={{ 
          ...defaultHeaderOptions,
          title: 'Quiz Details' 
        }} 
      />
      <Stack.Screen 
        name="CreateQuiz" 
        component={CreateQuizScreen} 
        options={{ 
          title: 'Create Quiz', headerShown: false 
        }} 
      />
      <Stack.Screen 
        name="GroupManagement" 
        component={GroupManagementScreen} 
        options={{ 
          ...defaultHeaderOptions,
          title: t('groupManagement') 
        }} 
      />
      <Stack.Screen
        name="UserProfile"
        component={UserProfileScreen}
        options={{
          ...defaultHeaderOptions,
          headerTitle: () => {
            return (
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name="person" size={20} color="#fff" style={{ marginRight: 6 }} />
                <Text style={{ color: '#fff', fontSize: 18 }}>{t('profile')}</Text>
              </View>
            );
          },
        }}
      />
      <Stack.Screen 
        name="Feedback" 
        component={CreateFeedbackScreen} 
        options={{
          ...defaultHeaderOptions,
          title: t('createFeedback'),
        }} 
      />
      <Stack.Screen 
        name="CreateQuestion" 
        component={CreateQuestionScreen} 
        options={{ 
          ...defaultHeaderOptions,
          title: t('createQuestions') 
        }} 
      />
      <Stack.Screen 
        name="QuizResponse" 
        component={QuizResponseScreen} 
        options={{ 
          ...defaultHeaderOptions,
          title: t('quizResponse')
        }} 
      />
      <Stack.Screen 
        name="QuizAnalysis" 
        component={QuizAnalysisScreen} 
        options={{ 
          ...defaultHeaderOptions,
          title: t('quizAnalysis')
        }} 
      />
      <Stack.Screen 
        name="QuizCreatorAnalysis" 
        component={QuizCreatorAnalysisScreen} 
        options={{ 
          ...defaultHeaderOptions,
          title: t('quizCreatorAnalysis')
        }} 
      />
      <Stack.Screen name="NotificationList" 
      component={NotificationListScreen}
      options={{ 
          ...defaultHeaderOptions,
          title: t('notificationList')
        }} />
    </Stack.Navigator>
  );
}
