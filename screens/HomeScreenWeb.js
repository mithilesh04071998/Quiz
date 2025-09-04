import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, TextInput, FlatList } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function HomeScreenWeb({ navigation }) {
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('home');

  const navigationItems = [
    { id: 'home', title: t('home'), icon: 'home-outline' },
    { id: 'dashboard', title: t('dashboard'), icon: 'grid-outline' },
    { id: 'quizzes', title: t('browseQuizzes'), icon: 'library-outline' },
    { id: 'groups', title: t('groups'), icon: 'people-outline' },
    { id: 'analytics', title: t('analytics'), icon: 'bar-chart-outline' },
    { id: 'profile', title: t('profile'), icon: 'person-outline' }
  ];

  const renderQuizzes = () => (
    <View style={styles.pageContent}>
      <View style={styles.pageHeader}>
        <Text style={styles.pageTitle}>{t('browseQuizzes')}</Text>
        <View style={styles.headerActions}>
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={20} color="#6b7280" />
            <TextInput
              style={styles.searchInput}
              placeholder={t('searchQuizzes')}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
          {user?.role === 'ADMIN' && (
            <TouchableOpacity style={styles.primaryButton} onPress={() => navigation.navigate('CreateQuiz')}>
              <Ionicons name="add" size={20} color="white" />
              <Text style={styles.buttonText}>{t('createQuiz')}</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );

  const renderProfile = () => (
    <View style={styles.pageContent}>
      <View style={styles.profileHeader}>
        <View style={styles.profileAvatar}>
          <Text style={styles.profileInitial}>{user?.username?.charAt(0).toUpperCase()}</Text>
        </View>
        <View style={styles.profileInfo}>
          <Text style={styles.profileName}>{user?.username}</Text>
          <Text style={styles.profileEmail}>{user?.email}</Text>
          <View style={styles.profileBadge}>
            <Text style={styles.badgeText}>{user?.role || t('student')}</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.editButton} onPress={() => navigation.navigate('UserProfile')}>
          <Ionicons name="pencil" size={20} color="#667eea" />
          <Text style={styles.editButtonText}>{t('editProfile')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderHome = () => (
    <View style={styles.pageContent}>
      <View style={styles.homeHeader}>
        <Text style={styles.pageTitle}>{t('welcomeToQuizosphere')}</Text>
        <Text style={styles.pageSubtitle}>{t('ultimateLearningCompanion')}</Text>
      </View>

      <View style={styles.homeHero}>
        <LinearGradient colors={['#667eea', '#764ba2']} style={styles.homeHeroGradient}>
          <View style={styles.homeHeroContent}>
            <Text style={styles.homeHeroTitle}>{t('startLearningJourney')}</Text>
            <Text style={styles.homeHeroSubtitle}>
              {t('exploreThousandsOfQuizzes')}
            </Text>
            <View style={styles.homeHeroButtons}>
              <TouchableOpacity style={styles.homeHeroPrimary} onPress={() => navigation.navigate('QuizListPage')}>
                <Ionicons name="play" size={20} color="white" />
                <Text style={styles.homeHeroPrimaryText}>{t('takeQuiz')}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.homeHeroSecondary} onPress={() => setActiveTab('dashboard')}>
                <Text style={styles.homeHeroSecondaryText}>{t('viewDashboard')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </LinearGradient>
      </View>
    </View>
  );

  if (!user) {
    return (
      <View style={styles.container}>
        <View style={styles.guestLayout}>
          <View style={styles.guestHeader}>
            <View style={styles.headerContent}>
              <View style={styles.brand}>
                <Image source={require('../assets/quiz_logo.png')} style={styles.logo} />
                <Text style={styles.brandName}>{t('quizosphere')}</Text>
              </View>
              <View style={styles.authButtons}>
                <TouchableOpacity style={styles.loginButton} onPress={() => navigation.navigate('Login')}>
                  <Text style={styles.loginText}>{t('signIn')}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.signupButton} onPress={() => navigation.navigate('Signup')}>
                  <Text style={styles.signupText}>{t('getStarted')}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          <LinearGradient colors={['#667eea', '#764ba2']} style={styles.heroSection}>
            <View style={styles.heroContent}>
              <Text style={styles.heroTitle}>{t('masterAnySubject')}</Text>
              <Text style={styles.heroSubtitle}>
                {t('joinThousands')}
              </Text>
              <TouchableOpacity style={styles.ctaButton} onPress={() => navigation.navigate('Signup')}>
                <Text style={styles.ctaText}>{t('startLearningNow')}</Text>
                <Ionicons name="arrow-forward" size={20} color="white" />
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.sidebar}>
        <View style={styles.sidebarHeader}>
          <Image source={require('../assets/quiz_logo.png')} style={styles.sidebarLogo} />
          <Text style={styles.sidebarTitle}>{t('quizosphere')}</Text>
        </View>
        
        <View style={styles.navigation}>
          {navigationItems.map(item => (
            <TouchableOpacity
              key={item.id}
              style={[styles.navItem, activeTab === item.id && styles.activeNavItem]}
              onPress={() => setActiveTab(item.id)}
            >
              <Ionicons 
                name={activeTab === item.id ? item.icon.replace('-outline', '') : item.icon} 
                size={20} 
                color={activeTab === item.id ? '#667eea' : '#6b7280'} 
              />
              <Text style={[styles.navText, activeTab === item.id && styles.activeNavText]}>
                {item.title}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.sidebarFooter}>
          <TouchableOpacity style={styles.logoutButton} onPress={logout}>
            <Ionicons name="log-out-outline" size={20} color="#ef4444" />
            <Text style={styles.logoutText}>{t('logout')}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.mainContent}>
        <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {renderTabContent()}
        </ScrollView>
      </View>
    </View>
  );
}

const additionalStyles = StyleSheet.create({
  quizOptionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 20,
    marginBottom: 30,
  },
  quizOptionCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    minWidth: 280,
    flex: 1,
    maxWidth: 320,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#f3f4f6',
  },
  optionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  optionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 8,
  },
  optionDesc: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 16,
  },
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#f8fafc',
  },
  sidebar: {
    width: 280,
    backgroundColor: 'white',
    borderRightWidth: 1,
    borderRightColor: '#e5e7eb',
    padding: 24,
    justifyContent: 'space-between',
  },
  sidebarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 40,
    paddingBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  sidebarLogo: {
    width: 36,
    height: 36,
    marginRight: 12,
  },
  sidebarTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  navigation: {
    flex: 1,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginBottom: 8,
    transition: 'all 0.2s ease',
  },
  activeNavItem: {
    backgroundColor: '#f0f4ff',
  },
  navText: {
    marginLeft: 16,
    fontSize: 16,
    color: '#6b7280',
    fontWeight: '500',
  },
  activeNavText: {
    color: '#667eea',
    fontWeight: '600',
  },
  sidebarFooter: {
    paddingTop: 24,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#fee2e2',
    backgroundColor: '#fef2f2',
  },
  logoutText: {
    marginLeft: 12,
    color: '#ef4444',
    fontWeight: '600',
  },
  mainContent: {
    flex: 1,
  },
  scrollContent: {
    flex: 1,
  },
  pageContent: {
    padding: 40,
  },
  dashboardHeader: {
    marginBottom: 32,
  },
  pageTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 8,
  },
  pageSubtitle: {
    fontSize: 18,
    color: '#64748b',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 24,
    marginBottom: 40,
  },
  statCard: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  statGradient: {
    padding: 24,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    marginTop: 12,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: 'white',
    opacity: 0.9,
    textAlign: 'center',
  },
  section: {
    marginBottom: 40,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 20,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    gap: 20,
  },
  actionCard: {
    flex: 1,
    backgroundColor: 'white',
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  actionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 8,
  },
  actionDesc: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
  },
  activityCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  activityIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 4,
  },
  activityTime: {
    fontSize: 14,
    color: '#64748b',
  },
  pageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 32,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    minWidth: 300,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    color: '#1e293b',
    outline: 'none',
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#667eea',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  buttonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
  },
  quizGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 24,
  },
  quizCard: {
    width: '48%',
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  quizCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  quizTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    flex: 1,
    marginRight: 12,
  },
  difficultyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  difficultyText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  quizDescription: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 16,
    lineHeight: 20,
  },
  quizFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  quizMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    color: '#6b7280',
  },
  groupGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 24,
  },
  groupCard: {
    width: '31%',
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  groupAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#667eea',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  groupInitial: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  groupInfo: {
    flex: 1,
  },
  groupName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  groupMembers: {
    fontSize: 14,
    color: '#64748b',
  },
  groupDescription: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 16,
    lineHeight: 20,
  },
  secondaryButton: {
    backgroundColor: '#f1f5f9',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#667eea',
    fontWeight: '600',
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 32,
    borderRadius: 16,
    marginBottom: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  profileAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#667eea',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 24,
  },
  profileInitial: {
    color: 'white',
    fontSize: 32,
    fontWeight: 'bold',
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 16,
    color: '#64748b',
    marginBottom: 8,
  },
  profileBadge: {
    backgroundColor: '#f0f4ff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  badgeText: {
    color: '#667eea',
    fontSize: 14,
    fontWeight: '600',
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#667eea',
    gap: 8,
  },
  editButtonText: {
    color: '#667eea',
    fontWeight: '600',
  },
  profileStats: {
    flexDirection: 'row',
    gap: 24,
    marginBottom: 40,
  },
  profileStatCard: {
    flex: 1,
    backgroundColor: 'white',
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 4,
  },
  quickLinksGrid: {
    flexDirection: 'row',
    gap: 20,
  },
  quickLink: {
    flex: 1,
    backgroundColor: 'white',
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  quickLinkText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginTop: 12,
    textAlign: 'center',
  },
  analyticsGrid: {
    flexDirection: 'row',
    gap: 24,
  },
  analyticsCard: {
    flex: 1,
    backgroundColor: 'white',
    padding: 24,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 20,
  },
  performanceChart: {
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 12,
  },
  chartPlaceholder: {
    fontSize: 16,
    color: '#64748b',
  },
  subjectList: {
    gap: 16,
  },
  subjectItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  subjectName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
    width: 80,
  },
  progressBar: {
    flex: 1,
    height: 8,
    backgroundColor: '#f1f5f9',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#667eea',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#667eea',
    width: 40,
    textAlign: 'right',
  },
  // Guest Layout Styles
  guestLayout: {
    flex: 1,
  },
  guestHeader: {
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    padding: 20,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    maxWidth: 1200,
    alignSelf: 'center',
    width: '100%',
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    width: 40,
    height: 40,
    marginRight: 12,
  },
  brandName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  authButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  loginButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#667eea',
  },
  loginText: {
    color: '#667eea',
    fontWeight: '600',
  },
  signupButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#667eea',
  },
  signupText: {
    color: 'white',
    fontWeight: '600',
  },
  heroSection: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 80,
    minHeight: 500,
  },
  heroContent: {
    flex: 1,
    paddingRight: 40,
  },
  heroTitle: {
    fontSize: 48,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 20,
    lineHeight: 56,
  },
  heroSubtitle: {
    fontSize: 20,
    color: 'white',
    opacity: 0.9,
    marginBottom: 32,
    lineHeight: 28,
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
    alignSelf: 'flex-start',
    gap: 8,
  },
  ctaText: {
    color: '#667eea',
    fontSize: 18,
    fontWeight: '600',
  },
  heroImage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroImagePlaceholder: {
    fontSize: 120,
  },
  featuresSection: {
    padding: 80,
    backgroundColor: 'white',
  },
  featuresTitle: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#1e293b',
    textAlign: 'center',
    marginBottom: 48,
  },
  featuresGrid: {
    flexDirection: 'row',
    gap: 40,
  },
  featureCard: {
    flex: 1,
    alignItems: 'center',
    padding: 32,
  },
  featureTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e293b',
    marginTop: 16,
    marginBottom: 12,
  },
  featureDesc: {
    fontSize: 16,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 24,
  },
  homeHeader: {
    marginBottom: 32,
    textAlign: 'center',
  },
  homeHero: {
    marginBottom: 48,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  homeHeroGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 48,
    minHeight: 300,
  },
  homeHeroContent: {
    flex: 1,
    paddingRight: 32,
  },
  homeHeroTitle: {
    fontSize: 36,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 16,
    lineHeight: 44,
  },
  homeHeroSubtitle: {
    fontSize: 18,
    color: 'white',
    opacity: 0.9,
    marginBottom: 32,
    lineHeight: 26,
  },
  homeHeroButtons: {
    flexDirection: 'row',
    gap: 16,
  },
  homeHeroPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  homeHeroPrimaryText: {
    color: '#667eea',
    fontSize: 16,
    fontWeight: '600',
  },
  homeHeroSecondary: {
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'white',
  },
  homeHeroSecondaryText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  homeHeroImage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  homeHeroEmoji: {
    fontSize: 120,
  },
  homeStatsSection: {
    marginBottom: 48,
  },
  homeSectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 24,
    textAlign: 'center',
  },
  homeStatsGrid: {
    flexDirection: 'row',
    gap: 20,
  },
  homeStatCard: {
    flex: 1,
    backgroundColor: 'white',
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  homeStatNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1e293b',
    marginTop: 12,
    marginBottom: 4,
  },
  homeStatLabel: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
  },
  homeFeaturedSection: {
    marginBottom: 48,
  },
  homeFeaturedGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 24,
  },
  homeFeaturedCard: {
    width: '48%',
    backgroundColor: 'white',
    padding: 32,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  homeFeaturedIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  homeFeaturedTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 12,
    textAlign: 'center',
  },
  homeFeaturedDesc: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 20,
  },
  homeRecentSection: {
    marginBottom: 32,
  },
  homeRecentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  homeViewAllText: {
    color: '#667eea',
    fontSize: 16,
    fontWeight: '600',
  },
  homeRecentList: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  homeRecentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  homeRecentIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  homeRecentContent: {
    flex: 1,
  },
  homeRecentTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 4,
  },
  homeRecentTime: {
    fontSize: 14,
    color: '#64748b',
  },
  quizOptionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 24,
    marginBottom: 24,
  },
  quizOptionCard: {
    width: '48%',
    backgroundColor: 'white',
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  optionIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  optionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 12,
    textAlign: 'center',
  },
  optionDesc: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 20,
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 16,
  },
});








