import React, { useState, useEffect } from 'react';
import { PieChart } from 'react-native-chart-kit';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useLanguage } from '../context/LanguageContext';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import config from '../utils/config';
import ThemeText from '../components/ThemeText';
import { useTheme } from '../context/ThemeContext';
import ThemeTextSecondary from '../components/ThemeTextSecondary';

const QuizAnalysisScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { t } = useLanguage();
  const { attemptId, quizId, quizTitle } = route.params;
  const { user } = useAuth();
  const { colors } = useTheme();

  const [activeTab, setActiveTab] = useState('analysis');
  const [loading, setLoading] = useState(false);
  const [analysisData, setAnalysisData] = useState(null);
  const [leaderboardData, setLeaderboardData] = useState([]);

  useEffect(() => {
    fetchQuizAnalysis();
    fetchLeaderboard();
  }, [attemptId]);

  const fetchQuizAnalysis = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${config.BASE_URL}/user/analysis/${attemptId}`, {
        headers: {
          'Authorization': `Bearer ${user.token}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setAnalysisData(data);
      } else {
        console.error('api response is not ok');
      }
    } catch (error) {
      console.error('Error fetching analysis:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchLeaderboard = async () => {
    try {
      // Replace with your actual API endpoint
      const response = await fetch(`${config.BASE_URL}/quiz/leaderboard/${quizId}`, {
        headers: {
          'Authorization': `Bearer ${user.token}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setLeaderboardData(data.candidates);
      } else {
        console.error('api response for fetching leaderboard is not ok');
      }
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
    }
  };

const renderQuestionBreakdown = () => {
  if (!analysisData) return null;

  const correct = Number(analysisData?.correctCount || 0);
  const wrong = Number(analysisData?.wrongCount || 0);
  const notAttempted = Number(analysisData?.notAttempted || 0);

  const pieData = [
    { key: 'Correct', value: correct, svg: { fill: '#10b981' } },
    { key: 'Wrong', value: wrong, svg: { fill: '#ef4444' } },
    { key: 'Not Attempted', value: notAttempted, svg: { fill: '#6b7280' } },
  ].filter(d => d.value > 0);

  const Labels = ({ slices }) =>
    slices.map((slice, index) => {
      const { pieCentroid, data } = slice;
      return (
        <SVGText
          key={index}
          x={pieCentroid[0]}
          y={pieCentroid[1]}
          fill="white"
          textAnchor="middle"
          alignmentBaseline="middle"
          fontSize={12}
          fontWeight="bold"
        >
          {data.value}
        </SVGText>
      );
    });

  return (
    <View style={[styles.chartCard, {backgroundColor: colors.card}]}>
      <ThemeText style={styles.chartTitle}>📊 Question Breakdown</ThemeText>

      <View style={styles.chartRow}>
        {/* Pie Chart */}
        <PieChart
          data={[
            {
              name: 'Correct',
              population: correct,
              color: '#10b981',
              legendFontColor: colors.textSecondary,
              legendFontSize: 6,
            },
            {
              name: 'Wrong',
              population: wrong,
              color: '#ef4444',
              legendFontColor: colors.textSecondary,
              legendFontSize: 6,
            },
            {
              name: 'Not Attempted',
              population: notAttempted,
              color: '#6b7280',
              legendFontColor: colors.textSecondary,
              legendFontSize: 6,
            },
          ].filter(d => d.population > 0)}
          width={170}  // you can also use Dimensions.get("window").width
          height={105}
          chartConfig={{
            backgroundColor: '#fff',
            backgroundGradientFrom: '#fff',
            backgroundGradientTo: '#fff',
            color: (opacity = 1) => `rgba(0,0,0,${opacity})`,
          }}
          accessor="population"
          backgroundColor="transparent"
          paddingLeft="0"
        />

        {/* Right-side Stats inside ONE Card */}
        <View style={[styles.statsCard, {backgroundColor: colors.box}]}>
          <View style={styles.statRow}>
            <ThemeTextSecondary style={styles.cardLabel}>Total</ThemeTextSecondary>
            <ThemeText style={styles.cardValue}>{analysisData?.questionCount}</ThemeText>
          </View>
          <View style={styles.statRow}>
            <ThemeTextSecondary style={styles.cardLabel}>Attempted</ThemeTextSecondary>
            <ThemeText style={styles.cardValue}>{analysisData?.attempted}</ThemeText>
          </View>
          <View style={styles.statRow}>
            <ThemeTextSecondary style={styles.cardLabel}>Correct</ThemeTextSecondary>
            <ThemeText style={styles.cardValue}>{correct}</ThemeText>
          </View>
          <View style={styles.statRow}>
            <ThemeTextSecondary style={styles.cardLabel}>Wrong</ThemeTextSecondary>
            <ThemeText style={styles.cardValue}>{wrong}</ThemeText>
          </View>
          <View style={styles.statRow}>
            <ThemeTextSecondary style={styles.cardLabel}>Not Attempted</ThemeTextSecondary>
            <ThemeText style={styles.cardValue}>{notAttempted}</ThemeText>
          </View>
          <View style={styles.statRow}>
            <ThemeTextSecondary style={styles.cardLabel}>Duration</ThemeTextSecondary>
            <ThemeText style={styles.cardValue}>{analysisData?.duration} s</ThemeText>
          </View>
        </View>
      </View>
    </View>
  );
};

  

  /** ----------------- Analysis Tab ---------------- */
  const renderAnalysisTab = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      {/* Performance Overview */}
      <View style={styles.performanceCard}>
        <LinearGradient
          colors={colors.isDark ? [colors.card, colors.card] : ['#66ea94ff', '#764ba2']}
          style={styles.performanceGradient}
        >
          <ThemeText style={styles.performanceTitle}>Performance Overview</ThemeText>
          <View style={styles.performanceStats}>
            <View style={styles.statItem}>
              <ThemeText style={styles.statValue}>
                {analysisData?.percentage?.toFixed(1) || 0}%
              </ThemeText>
              <ThemeTextSecondary style={styles.statLabel}>Percentage</ThemeTextSecondary>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <ThemeText style={styles.statValue}>{analysisData?.rank || 0}</ThemeText>
              <ThemeTextSecondary style={styles.statLabel}>Rank</ThemeTextSecondary>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <ThemeText style={styles.statValue}>
                {analysisData?.percentile?.toFixed(1) || 0}%
              </ThemeText>
              <ThemeTextSecondary style={styles.statLabel}>Percentile</ThemeTextSecondary>
            </View>
          </View>
        </LinearGradient>
      </View>

      {/* Question Breakdown */}
      {renderQuestionBreakdown()}

      {/* Insights */}
      <View style={[styles.insightsCard, {backgroundColor: colors.card}]}>
        <ThemeText style={styles.insightsTitle}>💡 Insights</ThemeText>
        <View style={styles.insightItem}>
          <Ionicons name="trending-up" size={20} color="#10b981" />
          <ThemeText style={styles.insightText}>
            You performed better than {analysisData?.percentile?.toFixed(1)}% of{' '}
            {analysisData?.candidateCount} participants
          </ThemeText>
        </View>
        <View style={styles.insightItem}>
          <Ionicons name="trophy" size={20} color="#f59e0b" />
          <ThemeText style={styles.insightText}>
            Rank #{analysisData?.rank} among {analysisData?.candidateCount} candidates
          </ThemeText>
        </View>
        <View style={styles.insightItem}>
          <Ionicons name="calendar" size={20} color="#3b82f6" />
          <ThemeText style={styles.insightText}>
            Submitted at {new Date(analysisData?.submittedAt).toLocaleString()}
          </ThemeText>
        </View>
      </View>
    </ScrollView>
  );

  const renderSolutionsTab = () => (
    <View style={styles.tabContent}>
      <View style={styles.solutionsCard}>
        <Ionicons name="document-text" size={64} color="#667eea" />
        <ThemeText style={styles.solutionsTitle}>View Your Solutions</ThemeText>
        <ThemeTextSecondary style={styles.solutionsSubtitle}>
          Review your answers and see the correct solutions for each question
        </ThemeTextSecondary>
        <TouchableOpacity
          style={styles.viewSolutionsButton}
          onPress={() => navigation.navigate('QuizResponse', { 
            attemptId: attemptId, 
            quizTitle: quizTitle 
          })}
        >
          <Text style={styles.viewSolutionsButtonText}>View Solutions</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderLeaderboardTab = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      <View style={styles.leaderboardHeader}>
        <ThemeText style={styles.leaderboardTitle}>🏆 Quiz Leaderboard</ThemeText>
        <ThemeTextSecondary style={styles.leaderboardSubtitle}>
          Top performers in your quiz
        </ThemeTextSecondary>
      </View>
  
      {leaderboardData.map((participant, index) => (
        <View key={index} style={[styles.leaderboardItem, {backgroundColor: colors.box}]}>
          {/* Rank */}
          <View style={styles.rankContainer}>
            {index + 1 <= 3 ? (
              <View style={[
                styles.rankBadge,
                index + 1 === 1 && styles.goldBadge,
                index + 1 === 2 && styles.silverBadge,
                index + 1 === 3 && styles.bronzeBadge,
              ]}>
                <Text style={styles.rankBadgeText}>{index + 1}</Text>
              </View>
            ) : (
              <Text style={styles.rankText}>{index + 1}</Text>
            )}
          </View>
  
          {/* Participant Info */}
          <View style={styles.participantInfo}>
            <ThemeText style={styles.participantName}>{participant.name}</ThemeText>
            <ThemeTextSecondary style={styles.participantTime}>
              Submitted at {new Date(participant.submittedAt).toLocaleString()}
            </ThemeTextSecondary>
            <ThemeTextSecondary style={styles.participantStats}>
              ✅ {participant.correctCount} | ❌ {participant.wrongCount} | 📌 {participant.attemptedCount}
            </ThemeTextSecondary>
          </View>
  
          {/* Score & Duration */}
          <View style={styles.scoreContainer}>
            <Text style={styles.scoreText}>{participant.score.toFixed(1)}%</Text>
            <Text style={styles.durationText}>{participant.duration} sec</Text>
          </View>
        </View>
      ))}
  
      {/* Export Button */}
      <TouchableOpacity style={styles.exportButton}>
        <Ionicons name="download" size={20} color="#ffffff" />
        <Text style={styles.exportButtonText}>Export Results</Text>
      </TouchableOpacity>
    </ScrollView>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'analysis':
        return renderAnalysisTab();
      case 'solutions':
        return renderSolutionsTab();
      case 'leaderboard':
        return renderLeaderboardTab();
      default:
        return renderAnalysisTab();
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#667eea" />
        <ThemeText style={styles.loadingText}>Loading analysis...</ThemeText>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.sectionHeader}>
        <TouchableOpacity
          style={[
            styles.sectionButton,
            activeTab === "analysis" && styles.activeSectionButton,
          ]}
          onPress={() => setActiveTab("analysis")}
        >
          <Ionicons
            name="analytics"
            size={16}
            color={activeTab === "analysis" ? "#fff" : "#64748b"}
          />
          <Text
            style={[
              styles.sectionButtonText,
              activeTab === "analysis" && styles.activeSectionButtonText,
            ]}
          >
            Analysis
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.sectionButton,
            activeTab === "solutions" && styles.activeSectionButton,
          ]}
          onPress={() => setActiveTab("solutions")}
        >
        <Ionicons 
          name="document-text" 
          size={16} 
          color={activeTab === 'solutions' ? '#667eea' : '#64748b'} 
        />
          <Text
            style={[
              styles.sectionButtonText,
              activeTab === "solutions" && styles.activeSectionButtonText,
            ]}
          >
            Solutions
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.sectionButton,
            activeTab === "leaderboard" && styles.activeSectionButton,
          ]}
          onPress={() => setActiveTab("leaderboard")}
        >
          <Ionicons
            name="trophy"
            size={16}
            color={activeTab === "leaderboard" ? "#fff" : "#64748b"}
          />
          <Text
            style={[
              styles.sectionButtonText,
              activeTab === "leaderboard" && styles.activeSectionButtonText,
            ]}
          >
            Leaderboard
          </Text>
        </TouchableOpacity>
      </View>

      {/* Tab Content */}
      {renderTabContent()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  tabContent: {
    flex: 1,
    padding: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#64748b',
  },
  performanceCard: {
    borderRadius: 16,
    marginBottom: 24,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  performanceGradient: {
    padding: 24,
    borderRadius: 16,
  },
  performanceTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: 20,
  },
  performanceStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    opacity: 0.9,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#ffffff',
    opacity: 0.3,
  },
  insightsCard: {
    borderRadius: 12,
    padding: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  insightsTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 16,
  },
  insightItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  insightText: {
    marginLeft: 12,
    fontSize: 14,
    flex: 1,
  },
  solutionsCard: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  solutionsTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 24,
    marginBottom: 12,
    textAlign: 'center',
  },
  solutionsSubtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  viewSolutionsButton: {
    backgroundColor: '#667eea',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  viewSolutionsButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  leaderboardHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  leaderboardTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  leaderboardSubtitle: {
    fontSize: 16,
  },
  leaderboardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  rankContainer: {
    width: 40,
    alignItems: 'center',
  },
  rankBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  goldBadge: {
    backgroundColor: '#fbbf24',
  },
  silverBadge: {
    backgroundColor: '#9ca3af',
  },
  bronzeBadge: {
    backgroundColor: '#d97706',
  },
  rankBadgeText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  rankText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#64748b',
  },
  participantInfo: {
    flex: 1,
    marginLeft: 16,
  },
  participantName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  participantTime: {
    fontSize: 12
  },
  scoreContainer: {
    alignItems: 'flex-end',
  },
  scoreText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#10b981',
  },
  exportButton: {
    backgroundColor: '#667eea',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginTop: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  exportButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  chartRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  chartCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    textAlign: 'center',
  },
  statsCard: {
    flex: 1,
    marginLeft: 12,
    borderRadius: 12,
    padding: 12,
    justifyContent: 'space-between',
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  cardLabel: {
    fontSize: 13
  },
  cardValue: {
    fontSize: 13,
    fontWeight: '600'
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between", 
    alignItems: "center",
    padding: 4,                     
    marginHorizontal: 12,
    marginTop: 12,
    borderRadius: 12,
  },
  sectionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 6,              
    marginHorizontal: 2,            
    borderRadius: 8,
  },
  activeSectionButton: {
    backgroundColor: "#667eea",
  },
  sectionButtonText: {
    marginLeft: 0,
    fontSize: 13,
    fontWeight: "600",
    color: "#64748b",
  },
  activeSectionButtonText: {
    color: "#ffffff",
  }
});

export default QuizAnalysisScreen;
