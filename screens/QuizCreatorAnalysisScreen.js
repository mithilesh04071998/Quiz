import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
  Alert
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



const { width, height } = Dimensions.get('window');

const QuizCreatorAnalysisScreen = () => {
  const navigation = useNavigation();
  const { user } = useAuth();
  const route = useRoute();
  const { t } = useLanguage();
  const { quizId, isActive } = route.params;

  const [activeTab, setActiveTab] = useState('analysis');
  const [loading, setLoading] = useState(false);
  const [analysisData, setAnalysisData] = useState(null);
  const [leaderboardData, setLeaderboardData] = useState([]);
  const [questionAnalysis, setQuestionAnalysis] = useState([]);
  const {colors}  = useTheme();

  useEffect(() => {
    fetchQuizCreatorAnalysis();
    fetchLeaderboard();
    fetchQuestionAnalysis();
  }, [quizId]);

  const fetchQuizCreatorAnalysis = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${config.BASE_URL}/quiz/analysis/${quizId}`, {
        headers: {
          'Authorization': `Bearer ${user.token}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setAnalysisData(data);
      } else {
        console.error("quiz-analysis api response in not ok");
      }
    } catch (error) {
      console.error('Error fetching creator analysis:', error);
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
        console.error("question-analysis api response in not ok");
      }
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
    }
  };

  const fetchQuestionAnalysis = async () => {
    try {
      const response = await fetch(`${config.BASE_URL}/quiz/analysis/question/${quizId}`, {
        headers: {
          'Authorization': `Bearer ${user.token}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setQuestionAnalysis(data);
      } else {
        console.error("question-analysis api response in not ok");
      }
    } catch (error) {
      console.error('Error fetching question analysis:', error);
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Easy': return '#10b981';
      case 'Medium': return '#f59e0b';
      case 'Hard': return '#ef4444';
      default: return '#64748b';
    }
  };

  const renderAnalysisTab = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      {/* Quiz Status Card */}
      <View style={[styles.statusCard, {backgroundColor: colors.card}]}>
        <View style={styles.statusHeader}>
          <Ionicons 
            name={isActive
              ? "time"
              :  "checkmark-circle"
            } 
            size={24} 
            color={isActive
              ? "#f59e0b"
              : "#10b981"
            } 
          />
          <ThemeText style={styles.statusTitle}>
            {isActive 
              ? "Quiz In Progress"
              : "Quiz Completed"
            }
          </ThemeText>
        </View>
        <ThemeTextSecondary style={styles.statusDescription}>
          {isActive 
            ? "Monitor real-time progress and participant performance"
            : "View detailed analysis and results from your completed quiz"
          }
        </ThemeTextSecondary>
      </View>

      {/* Overview Card */}
      <View style={styles.overviewCard}>
        <LinearGradient
          colors={colors.isDark ? [colors.card, colors.card] : ['#66ea94ff', '#764ba2']}
          style={styles.overviewGradient}
        >
          <Text style={styles.overviewTitle}>Quiz Performance Overview</Text>
          <View style={styles.overviewStats}>
            <View style={styles.overviewStat}>
              <Text style={styles.overviewStatValue}>{analysisData?.totalCandidates || 0}</Text>
              <Text style={styles.overviewStatLabel}>Total Candidates</Text>
            </View>
            <View style={styles.overviewStatDivider} />
            <View style={styles.overviewStat}>
              <Text style={styles.overviewStatValue}>{analysisData?.completedCandidates || 0}</Text>
              <Text style={styles.overviewStatLabel}>Completed</Text>
            </View>
            <View style={styles.overviewStatDivider} />
            <View style={styles.overviewStat}>
              <Text style={styles.overviewStatValue}>{analysisData?.averageScore || 0}%</Text>
              <Text style={styles.overviewStatLabel}>Avg Score</Text>
            </View>
          </View>
        </LinearGradient>
      </View>

      {/* Score Distribution */}
      <View style={[styles.scoreDistributionCard, {backgroundColor: colors.card}]}>
        <ThemeText style={styles.cardTitle}>📊 Score Distribution</ThemeText>
        <View style={styles.scoreStats}>
          <View style={styles.scoreStat}>
            <View style={styles.scoreStatIcon}>
              <Ionicons name="trophy" size={24} color="#fbbf24" />
            </View>
            <View style={styles.scoreStatContent}>
              <ThemeText style={styles.scoreStatValue}>{analysisData?.highestScore || 0}%</ThemeText>
              <ThemeTextSecondary style={styles.scoreStatLabel}>Highest Score</ThemeTextSecondary>
            </View>
          </View>
          <View style={styles.scoreStat}>
            <View style={styles.scoreStatIcon}>
              <Ionicons name="trending-down" size={24} color="#ef4444" />
            </View>
            <View style={styles.scoreStatContent}>
              <ThemeText style={styles.scoreStatValue}>{analysisData?.lowestScore || 0}%</ThemeText>
              <ThemeTextSecondary style={styles.scoreStatLabel}>Lowest Score</ThemeTextSecondary>
            </View>
          </View>
        </View>
      </View>

      {/* Question Analysis */}
      <View style={[styles.questionAnalysisCard, {backgroundColor: colors.card}]}>
        <ThemeText style={styles.cardTitle}>🔍 Question-by-Question Analysis</ThemeText>
        <ThemeTextSecondary style={styles.cardSubtitle}>
          Performance breakdown for each question
        </ThemeTextSecondary>
        
        {questionAnalysis.map((question, index) => (
          <View key={index} style={[styles.questionItem, {backgroundColor: colors.box}]}>
            {/* Question Header */}
            <ThemeText style={styles.questionPrompt} numberOfLines={2}>
              Q{index + 1}. {question.prompt}
            </ThemeText>

            {/* Stats */}
            <View style={styles.questionStats}>
              <View style={styles.questionStat}>
                <ThemeTextSecondary style={styles.questionStatLabel}>Attempted</ThemeTextSecondary>
                <ThemeText style={styles.questionStatValue}>{question.attemptedCount}</ThemeText>
              </View>
              <View style={styles.questionStat}>
                <ThemeTextSecondary style={styles.questionStatLabel}>Correct</ThemeTextSecondary>
                <ThemeText style={styles.questionStatValue}>{question.correctCount}</ThemeText>
              </View>
              <View style={styles.questionStat}>
                <ThemeTextSecondary style={styles.questionStatLabel}>Wrong</ThemeTextSecondary>
                <ThemeText style={styles.questionStatValue}>{question.wrongCount}</ThemeText>
              </View>
              <View style={styles.questionStat}>
                <ThemeTextSecondary style={styles.questionStatLabel}>Success</ThemeTextSecondary>
                <ThemeText style={styles.questionStatValue}>
                  {Math.round(question.successRate)}%
                </ThemeText>
              </View>
            </View>

            {/* Success Rate Progress Bar */}
            <View style={styles.successRateBar}>
              <View 
                style={[
                  styles.successRateFill,
                  { width: `${question.successRate}%`, backgroundColor: '#10b981' }
                ]}
              />
            </View>
          </View>
        ))}
      </View>

      {/* Time Analysis */}
      <View style={[styles.timeAnalysisCard, {backgroundColor: colors.card}]}>
        <ThemeText style={styles.cardTitle}>⏱️ Time Analysis</ThemeText>
        <View style={styles.timeStats}>
          <View style={styles.timeStat}>
            <Ionicons name="time" size={24} color="#f59e0b" />
            <ThemeText style={styles.timeStatValue}>{analysisData?.averageTime || '00:00'}</ThemeText>
            <ThemeTextSecondary style={styles.timeStatLabel}>Average Time</ThemeTextSecondary>
          </View>
          <View style={styles.timeStat}>
            <Ionicons name="hourglass" size={24} color="#3b82f6" />
            <ThemeText style={styles.timeStatValue}>{analysisData?.totalDuration || '00:00'}</ThemeText>
            <ThemeTextSecondary style={styles.timeStatLabel}>Quiz Duration</ThemeTextSecondary>
          </View>
        </View>
      </View>
    </ScrollView>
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

      {/* Tab Navigation */}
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
            size={18}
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
            activeTab === "leaderboard" && styles.activeSectionButton,
          ]}
          onPress={() => setActiveTab("leaderboard")}
        >
          <Ionicons
            name="trophy"
            size={18}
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
    fontSize: 16
  },
  statusCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 12,
  },
  statusDescription: {
    fontSize: 14,
    lineHeight: 22,
  },
  overviewCard: {
    borderRadius: 16,
    marginBottom: 24,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  overviewGradient: {
    padding: 24,
    borderRadius: 16,
  },
  overviewTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: 20,
  },
  overviewStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  overviewStat: {
    alignItems: 'center',
  },
  overviewStatValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 4,
  },
  overviewStatLabel: {
    fontSize: 12,
    color: '#ffffff',
    opacity: 0.9,
  },
  overviewStatDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#ffffff',
    opacity: 0.3,
  },
  scoreDistributionCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  scoreStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  scoreStat: {
    alignItems: 'center',
  },
  scoreStatIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  scoreStatContent: {
    alignItems: 'center',
  },
  scoreStatValue: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  scoreStatLabel: {
    fontSize: 12,
    textAlign: 'center',
  },
  questionAnalysisCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  cardSubtitle: {
    fontSize: 14,
    marginBottom: 20,
  },
  questionItem: {
    marginBottom: 20,
    padding: 16,
    borderRadius: 12,
  },
  questionStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  questionStat: {
    alignItems: 'center',
  },
  questionStatLabel: {
    fontSize: 10,
    marginBottom: 4,
  },
  questionStatValue: {
    fontSize: 14,
    fontWeight: '600'
  },
  successRateBar: {
    height: 6,
    backgroundColor: '#e2e8f0',
    borderRadius: 3,
  },
  successRateFill: {
    height: '100%',
    borderRadius: 3,
  },
  timeAnalysisCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  timeStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  timeStat: {
    alignItems: 'center',
  },
  timeStatValue: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 8,
    marginBottom: 4,
  },
  timeStatLabel: {
    fontSize: 12,
    textAlign: 'center',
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
    marginBottom: 2,
  },
  participantTime: {
    fontSize: 12,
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
  participantStats: {
  fontSize: 12,
  marginTop: 4,
},
durationText: {
  fontSize: 12,
  color: '#6b7280',
  marginTop: 2,
},
questionPrompt: {
  fontSize: 14,
  fontWeight: '600',
  marginBottom: 10,
},
sectionHeader: {
  flexDirection: "row",
  justifyContent: "center",
  alignItems: "center",
  backgroundColor: "#f1f5f9",
  padding: 6,
  marginHorizontal: 16,
  marginTop: 12,
  borderRadius: 12,
},
sectionButton: {
  flex: 1,
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "center",
  paddingVertical: 10,
  borderRadius: 10,
},
activeSectionButton: {
  backgroundColor: "#667eea",
},
sectionButtonText: {
  marginLeft: 6,
  fontSize: 14,
  fontWeight: "600",
  color: "#64748b",
},
activeSectionButtonText: {
  color: "#ffffff",
}
});

export default QuizCreatorAnalysisScreen;
