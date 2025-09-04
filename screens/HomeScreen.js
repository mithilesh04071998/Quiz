// screens/HomeScreen.js
import React, { useState, useEffect  } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  StatusBar,
  Image,
  Alert,
  Platform,
  TextInput,
  Dimensions
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import * as Notifications from 'expo-notifications';
import { useTheme } from '../context/ThemeContext';
import ThemeText from '../components/ThemeText'
import ThemeTextSecondary from '../components/ThemeTextSecondary';

const { width } = Dimensions.get('window');

export default function HomeScreen({ navigation }) {
  const { user, logout } = useAuth();
  const { language, changeLanguage, t } = useLanguage();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationCount, setNotificationCount] = useState(0);
  const { isDark, colors, toggleTheme } = useTheme();

  // ✅ Add useEffect for notifications here
  useEffect(() => {
    // Foreground listener
    const subscription = Notifications.addNotificationReceivedListener(() => {
      setNotificationCount(prev => prev + 1);
    });

    // Tap (background/terminated)
    const responseSubscription = Notifications.addNotificationResponseReceivedListener(() => {
      setNotificationCount(0); // reset badge when tapped
      navigation.navigate('NotificationList'); // 👈 route to your notification screen if you have one
    });

    return () => {
      subscription.remove();
      responseSubscription.remove();
    };
  }, [navigation]);

  const menuItems = [
    { id: 'dashboard', title: t('home'), icon: 'home', screen: null },
    { id: 'browse-quiz', title: t('browseQuizzes'), icon: 'library-outline', screen: 'QuizListPage' },
    { id: 'my-quizzes', title: t('myCreatedQuizzes'), icon: 'create', screen: 'MyCreatedQuizzes' },
    { id: 'attempted-quiz', title: t('quizHistory'), icon: 'checkmark-circle', screen: 'MyAttemptedQuizzes' },
    { id: 'add-questions', title: t('addQuestions'), icon: 'help-circle', screen: 'CreateQuestion' },
    { id: 'groups', title: t('myGroups'), icon: 'people', screen: 'GroupManagement' },
    { id: 'profile', title: t('profile'), icon: 'person', screen: 'UserProfile' },
    { id: 'feedback', title: t('feedback'), icon: 'chatbubble', screen: 'Feedback' },
  ];

  const handleMenuPress = (item) => {
    if (item.screen) {
      navigation.navigate(item.screen);
    } else {
      setActiveTab(item.id);
    }
    setSidebarOpen(false);
  };


  const renderSidebar = () => (
    <View style={[styles.sidebar, {backgroundColor: colors.card}, sidebarOpen && styles.sidebarOpen]}>
      <View style={styles.sidebarHeader}>
        <Image source={require('../assets/quiz_logo.png')} style={styles.sidebarLogo} />
        <ThemeText style={styles.sidebarTitle}>{t('quizosphere')}</ThemeText>
        <TouchableOpacity 
          style={styles.closeSidebar} 
          onPress={() => setSidebarOpen(false)}
        >
          <Ionicons name="close" size={24} color="#6b7280" />
        </TouchableOpacity>
      </View>
      
      <ScrollView style={styles.sidebarMenu}>
        {menuItems
          .filter(item => !item.adminOnly || user?.role === 'ADMIN' || user?.role === 'admin')
          .map((item) => (
          <TouchableOpacity
            key={item.id}
            style={[
              styles.menuItem,
              activeTab === item.id && styles.activeMenuItem
            ]}
            onPress={() => handleMenuPress(item)}
          >
            <Ionicons 
              name={item.icon} 
              size={20} 
              color={activeTab === item.id ? '#3b82f6' : '#6b7280'} 
            />
            <ThemeText style={[
              styles.menuText,
              activeTab === item.id && styles.activeMenuText
            ]}>
              {item.title}
            </ThemeText>
          </TouchableOpacity>
        ))}
        {/* 🌙 Theme Toggle in Menu Bar */}
        <TouchableOpacity style={styles.menuItem} onPress={toggleTheme}>
          <Ionicons
            name={isDark ? "moon" : "sunny"}
            size={20}
            color={isDark ? "#fbbf24" : "#2563eb"} // yellow for dark mode, blue for light
            style={{ marginRight: 10 }}
          />
          <Text style={{ color: colors.text, fontSize: 16 }}>
            {isDark ? "Dark Mode" : "Light Mode"}
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.logoutMenuItem} onPress={async () => {
          setSidebarOpen(false);
          await logout();
        }}>
          <Ionicons name="log-out" size={20} color="#ef4444" />
          <Text style={styles.logoutText}>{t('logout')}</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );

  const renderDashboard = () => (
    <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
      {/* Welcome Section with Background */}
      <View style={styles.welcomeContainer}>
        <Image 
          source={{ uri: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80' }}
          style={styles.welcomeBackground}
          resizeMode="cover"
        />
        <View style={styles.welcomeOverlay}>
          <View style={styles.welcomeContent}>
            <View style={styles.welcomeTextContainer}>
              <Text style={styles.welcomeGreeting}>{t('welcomeBack')}</Text>
              <Text style={styles.welcomeUsername}>{user?.username ? `${user.username}! 👋` : ''}</Text>
              <Text style={styles.welcomeSubtitle}>{t('readyToContinue')}</Text>
            </View>
            
            <TouchableOpacity style={styles.startQuizButton} onPress={() => navigation.navigate('QuizListPage')}>
              <View style={styles.startQuizGradient}>
                <Ionicons name="play" size={20} color="white" />
                <Text style={styles.startQuizText}>{t('startQuiz')}</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <ThemeText style={styles.sectionTitle}>{t('quickActions')}</ThemeText>
        <View style={styles.quickActionsGrid}>
          <TouchableOpacity style={[styles.actionCard, { backgroundColor: colors.card }]} onPress={() => navigation.navigate('QuizListPage')}>
            <LinearGradient colors={['#3b82f6', '#1d4ed8']} style={styles.actionIcon}>
              <Ionicons name="play" size={24} color="white" />
            </LinearGradient>
            <ThemeText style={styles.actionTitle}>{t('takeQuiz')}</ThemeText>
          </TouchableOpacity>
          
          <TouchableOpacity style={[styles.actionCard, { backgroundColor: colors.card }]} onPress={() => navigation.navigate('CreateQuiz')}>
            <LinearGradient colors={['#f59e0b', '#d97706']} style={styles.actionIcon}>
              <Ionicons name="add" size={24} color="white" />
            </LinearGradient>
            <ThemeText style={styles.actionTitle}>{t('createQuiz')}</ThemeText>
          </TouchableOpacity>
          
          <TouchableOpacity style={[styles.actionCard, { backgroundColor: colors.card }]} onPress={() => navigation.navigate('MyCreatedQuizzes')}>
            <LinearGradient colors={['#8b5cf6', '#7c3aed']} style={styles.actionIcon}>
              <Ionicons name="create" size={24} color="white" />
            </LinearGradient>
            <ThemeText style={styles.actionTitle}>{t('myQuizzes')}</ThemeText>
          </TouchableOpacity>
          
          <TouchableOpacity style={[styles.actionCard, { backgroundColor: colors.card }]} onPress={() => navigation.navigate('GroupManagement')}>
            <LinearGradient colors={['#10b981', '#059669']} style={styles.actionIcon}>
              <Ionicons name="people" size={24} color="white" />
            </LinearGradient>
            <ThemeText style={styles.actionTitle}>{t('groups')}</ThemeText>
          </TouchableOpacity>
        </View>
      </View>

      {/* Recent Activity */}
      <View style={styles.section}>
        <ThemeText style={styles.sectionTitle}>{t('recentActivity')}</ThemeText>
        <View style={styles.activityList}>
          <View style={[styles.activityItem, { backgroundColor: colors.card }]}>
            <View style={[styles.activityIcon, { backgroundColor: '#3b82f6' }]}>
              <Ionicons name="library" size={16} color="white" />
            </View>
            <View style={styles.activityContent}>
              <ThemeText style={styles.activityTitle}>JavaScript Basics</ThemeText>
              <ThemeTextSecondary style={styles.activityDescription}>{t('score')}: 85%</ThemeTextSecondary>
              <ThemeTextSecondary style={styles.activityTime}>2 {t('hoursAgo')}</ThemeTextSecondary>
            </View>
          </View>
          
          <View style={[styles.activityItem, { backgroundColor: colors.card }]}>
            <View style={[styles.activityIcon, { backgroundColor: '#10b981' }]}>
              <Ionicons name="people" size={16} color="white" />
            </View>
            <View style={styles.activityContent}>
              <ThemeText style={styles.activityTitle}>Study Group Alpha</ThemeText>
              <ThemeTextSecondary style={styles.activityDescription}>{t('newMemberJoined')}</ThemeTextSecondary>
              <ThemeTextSecondary style={styles.activityTime}>4 {t('hoursAgo')}</ThemeTextSecondary>
            </View>
          </View>
          
          <View style={[styles.activityItem, { backgroundColor: colors.card }]}>
            <View style={[styles.activityIcon, { backgroundColor: '#f59e0b' }]}>
              <Ionicons name="trophy" size={16} color="white" />
            </View>
            <View style={styles.activityContent}>
              <ThemeText style={styles.activityTitle}>Quiz Master</ThemeText>
              <ThemeTextSecondary style={styles.activityDescription}>{t('completed10Quizzes')}</ThemeTextSecondary>
              <ThemeTextSecondary style={styles.activityTime}>1 {t('dayAgo')}</ThemeTextSecondary>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );

  const getBackgroundColor = () => (!user ? 'white' : colors.backgroundColor);

  // Single return statement for both guest and logged-in users
  return (
    <View style={[styles.container, {backgroundColor: getBackgroundColor()}]}>
      <StatusBar barStyle="light-content" backgroundColor="#667eea" />
      
             {/* Unified Header */}
       {!user ? (
         <LinearGradient colors={['#667eea', '#764ba2']} style={styles.guestHeader}>
          <View style={styles.guestHeaderContent}>
            <View style={styles.brandSection}>
              <Image source={require('../assets/quiz_logo.png')} style={styles.guestLogo} />
            </View>
            <View style={styles.guestHeaderButtons}>
              <TouchableOpacity 
                style={styles.guestLanguageBtn} 
                onPress={() => changeLanguage(language === 'en' ? 'hi' : 'en')}
              >
                <Text style={styles.guestLanguageText}>{language === 'en' ? 'हिं' : 'EN'}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.guestLoginBtn} onPress={() => navigation.navigate('Login')}>
                <Text style={styles.guestLoginText}>{t('signIn')}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.guestSignupBtn} onPress={() => navigation.navigate('Signup')}>
                <Text style={styles.guestSignupText}>{t('getStarted')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </LinearGradient>
             ) : (
         <LinearGradient colors={['#667eea', '#764ba2']} style={styles.header}>
          <View style={styles.headerContent}>
            <TouchableOpacity 
              style={styles.menuButton} 
              onPress={() => setSidebarOpen(true)}
            >
              <Ionicons name="menu" size={24} color="white" />
            </TouchableOpacity>
            
            <View style={styles.headerLeft}>
              <Image source={require('../assets/quiz_logo.png')} style={styles.headerLogo} />
            </View>
            
            <View style={styles.headerCenter} />
            
            <View style={styles.headerRight}>
              {/* Language Selector */}
              <TouchableOpacity 
                style={styles.languageButton} 
                onPress={() => changeLanguage(language === 'en' ? 'hi' : 'en')}
              >
                <Text style={styles.languageText}>{language === 'en' ? 'हिं' : 'EN'}</Text>
              </TouchableOpacity>
              
              {/* 🔔 Notification Button */}
              <TouchableOpacity 
                style={styles.notificationButton}
                onPress={() => {
                  setNotificationCount(0); // clear badge when opened
                  navigation.navigate("NotificationList"); // optional screen
                }}
              >
                <Ionicons name="notifications" size={24} color="white" />
                {notificationCount > 0 && (
                  <View style={styles.notificationBadge}>
                    <Text style={styles.notificationCount}>{notificationCount}</Text>
                  </View>
                )}
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.profileButton} 
                onPress={() => navigation.navigate('UserProfile')}
              >
                <Text style={styles.profileInitial}>
                  {user?.username ? user.username.charAt(0).toUpperCase() : ''}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </LinearGradient>
      )}

      {/* Sidebar Overlay */}
      {sidebarOpen && (
        <TouchableOpacity 
          style={styles.overlay} 
          onPress={() => setSidebarOpen(false)}
          activeOpacity={1}
        />
      )}

      {/* Sidebar */}
      {renderSidebar()}

      {/* Main Content */}
      {!user ? (
        <ScrollView style={styles.guestContent} showsVerticalScrollIndicator={false}>
          <View style={styles.heroSection}>
            <View style={styles.heroContent}>
              <Text style={styles.heroTitle}>{t('masterAnySubject')}</Text>
              <Text style={styles.heroSubtitle}>
                {t('joinThousands')}
              </Text>
              
              <View style={styles.heroCTA}>
                <TouchableOpacity style={styles.primaryCTA} onPress={() => navigation.navigate('Signup')}>
                  <Ionicons name="rocket" size={20} color="white" />
                  <Text style={styles.primaryCTAText}>{t('startLearningNow')}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.secondaryCTA} onPress={() => navigation.navigate('Login')}>
                  <Text style={styles.secondaryCTAText}>{t('alreadyHaveAccount')}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ScrollView>
      ) : (
        renderDashboard()
      )}
    </View>
  );


}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    //backgroundColor: '#f8fafc',
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? 50 : 25,
    paddingBottom: 15,
    paddingHorizontal: 20,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  menuButton: {
    padding: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 0,
    justifyContent: 'flex-start',
    marginLeft: 12,
    minWidth: 60,
  },
  headerCenter: {
    flex: 1,
  },
  headerLogo: {
    width: 36,
    height: 36,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  profileButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  profileInitial: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    zIndex: 1,
  },
  sidebar: {
    position: 'absolute',
    top: 0,
    left: -240, // Reduced from -280
    width: 240, // Reduced from 280
    height: '100%',
    zIndex: 2,
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 10,
  },
  sidebarOpen: {
    left: 0,
  },
  sidebarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  sidebarLogo: {
    width: 32,
    height: 32,
    marginRight: 10,
  },
  sidebarTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
  },
  closeSidebar: {
    padding: 4,
  },
  sidebarMenu: {
    flex: 1,
    paddingTop: 10,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    marginHorizontal: 10,
    borderRadius: 8,
  },
  activeMenuItem: {
    backgroundColor: '#eff6ff',
  },
  menuText: {
    fontSize: 16,
    marginLeft: 15,
  },
  activeMenuText: {
    color: '#3b82f6',
    fontWeight: '500',
  },
  logoutMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    marginHorizontal: 10,
    marginTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  logoutText: {
    fontSize: 16,
    color: '#ef4444',
    marginLeft: 15,
  },
  content: {
    flex: 1,
    padding: 4, // Reduced from 20 to minimal padding
  },
  welcomeContainer: {
    height: Dimensions.get('window').height * 0.85, // 90% of screen height
    borderRadius: 0, // Removed border radius for full width
    overflow: 'hidden',
    marginBottom: 24,
    marginHorizontal: -4, // Negative margin to extend to edges
    position: 'relative',
  },
  welcomeBackground: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  welcomeOverlay: {
    flex: 1,
    justifyContent: 'center',
    padding: 32,
    backgroundColor: 'rgba(0, 0, 0, 0.4)', // Dark overlay for text readability
  },
  welcomeContent: {
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100%',
  },
  welcomeTextContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  welcomeGreeting: {
    fontSize: 20,
    color: 'rgba(255,255,255,0.9)',
    marginBottom: 8,
    textAlign: 'center',
  },
  welcomeUsername: {
    fontSize: 36,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 16,
    textAlign: 'center',
  },
  welcomeSubtitle: {
    fontSize: 18,
    color: 'rgba(255,255,255,0.9)',
    lineHeight: 26,
    textAlign: 'center',
    maxWidth: '80%',
  },
  startQuizButton: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  startQuizGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingVertical: 16,
    gap: 12,
    backgroundColor: 'rgba(59, 130, 246, 0.9)', // Semi-transparent blue instead of gradient
    borderRadius: 16,
  },
  startQuizText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '700',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    minWidth: (width - 60) / 2,
    borderRadius: 12,
    overflow: 'hidden',
  },
  statGradient: {
    padding: 16,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.9)',
    marginTop: 4,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  actionCard: {
    flex: 1,
    minWidth: (width - 60) / 2,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  activityList: {
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  activityIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 16,
    fontWeight: '600'
  },
  activityDescription: {
    fontSize: 14,
    marginTop: 2,
  },
  activityTime: {
    fontSize: 12,
    marginTop: 2,
  },
  // Guest styles
  guestHeader: {
    paddingTop: Platform.OS === 'ios' ? 50 : 25,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  guestHeaderContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brandSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  guestLogo: {
    width: 36,
    height: 36,
  },
  guestBrandName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  guestLanguageBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    minWidth: 50,
    alignItems: 'center',
  },
  guestLanguageText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  guestHeaderButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  guestLoginBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    backgroundColor: 'rgba(255,255,255,0.1)',
    minWidth: 80,
    alignItems: 'center',
  },
  guestLoginText: {
    color: 'white',
    fontWeight: '500',
  },
  guestSignupBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: 'white',
    minWidth: 100,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  guestSignupText: {
    color: '#1e40af',
    fontWeight: '600',
  },
  guestContent: {
    flex: 1,
  },
  heroSection: {
    padding: 20,
  },
  heroContent: {
    alignItems: 'center',
    textAlign: 'center',
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1f2937',
    textAlign: 'center',
    marginBottom: 16,
  },
  heroSubtitle: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  heroCTA: {
    alignItems: 'center',
    gap: 12,
  },
  primaryCTA: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3b82f6',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  primaryCTAText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryCTA: {
    paddingVertical: 8,
  },
  secondaryCTAText: {
    color: '#6b7280',
    fontSize: 14,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 0,
    minWidth: 140,
    justifyContent: 'flex-end',
  },
  notificationButton: {
    position: 'relative',
    padding: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#ef4444',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationCount: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  languageButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    minWidth: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  languageText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
});
