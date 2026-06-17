import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { TrendingUp, BarChart2, Star, RefreshCw } from 'lucide-react-native';
import { API_URL } from '@/constants/api';

const { width } = Dimensions.get('window');

interface HistoryPoint {
  date: string;
  relevance_score: number;
  actions_count: number;
}

export default function AnalyticsScreen() {
  const [loading, setLoading] = useState(true);
  const [analyticsData, setAnalyticsData] = useState<any>(null);

  const fetchAnalytics = async () => {
    try {
      const res = await fetch(`${API_URL}/analytics`);
      const json = await res.json();
      if (json.success) {
        setAnalyticsData(json);
      }
    } catch (e) {
      console.warn('Error loading analytics:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
    
    // Refresh periodically if on page
    const interval = setInterval(fetchAnalytics, 5000);
    return () => clearInterval(interval);
  }, []);

  if (loading && !analyticsData) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#E1306C" />
        <Text style={styles.loadingText}>Synthesizing Analytics...</Text>
      </View>
    );
  }

  const history: HistoryPoint[] = analyticsData?.history || [];
  const topicBreakdown = analyticsData?.topicBreakdown || {};

  // Find highest/current relevance scores
  const currentScore = history.length > 0 ? history[history.length - 1].relevance_score : 50;
  const startingScore = history.length > 0 ? history[0].relevance_score : 50;
  const improvement = currentScore - startingScore;

  // Maximum value for scaling the bar chart
  const maxScore = 100;

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#100824', '#06030c']} style={styles.gradient}>
        
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Personalization Analytics</Text>
          <Text style={styles.headerSubtitle}>Monitor relevance feedback and algorithmic training.</Text>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          {/* Summary Banner */}
          <View style={styles.summaryCard}>
            <View style={styles.summaryHeader}>
              <TrendingUp size={20} color="#E1306C" style={{ marginRight: 8 }} />
              <Text style={styles.summaryTitle}>TRAINING GAIN</Text>
            </View>
            <Text style={styles.relevanceDiff}>+{improvement}%</Text>
            <Text style={styles.summarySubtitle}>
              Relevance index grew from {startingScore}% to {currentScore}% over the last 7 sessions.
            </Text>
          </View>

          {/* Custom Relevance Bar Chart */}
          <View style={styles.card}>
            <Text style={styles.chartTitle}>Feed Relevance History</Text>
            <Text style={styles.chartSubtitle}>Algorithmic compliance rate over time (%).</Text>
            
            <View style={styles.chartContainer}>
              {history.map((pt, idx) => {
                const heightPercent = (pt.relevance_score / maxScore) * 100;
                // Parse date label
                const dateParts = pt.date.split('-');
                const label = dateParts.length > 2 ? `${dateParts[1]}/${dateParts[2]}` : pt.date;

                return (
                  <View key={idx} style={styles.chartCol}>
                    <View style={styles.chartBarTrack}>
                      <LinearGradient
                        colors={idx === history.length - 1 ? ['#FF3040', '#E1306C'] : ['#833AB4', '#E1306C']}
                        style={[styles.chartBar, { height: `${heightPercent}%` }]}
                      >
                        <Text style={styles.barLabelVal}>{pt.relevance_score}%</Text>
                      </LinearGradient>
                    </View>
                    <Text style={styles.barLabel}>{label}</Text>
                  </View>
                );
              })}
            </View>
          </View>

          {/* Category breakdown (Boosted / Reduced distribution) */}
          <View style={styles.card}>
            <View style={styles.sectionHeaderRow}>
              <BarChart2 size={16} color="#FCAF45" style={{ marginRight: 6 }} />
              <Text style={styles.cardTitle}>Interest Feedback Ratios</Text>
            </View>
            <Text style={styles.chartSubtitle}>Distribution of training likes (+) vs skipped/hided posts (-).</Text>

            <View style={styles.breakdownList}>
              {Object.keys(topicBreakdown).length > 0 ? (
                Object.keys(topicBreakdown).map(topic => {
                  const stats = topicBreakdown[topic];
                  const total = stats.likes + stats.skips;
                  const likePercent = total > 0 ? (stats.likes / total) * 100 : 0;
                  const skipPercent = total > 0 ? (stats.skips / total) * 100 : 0;

                  return (
                    <View key={topic} style={styles.topicRow}>
                      <View style={styles.topicHeader}>
                        <Text style={styles.topicName}>{topic}</Text>
                        <Text style={styles.topicCounts}>
                          {stats.likes} 👍 / {stats.skips} 🚫
                        </Text>
                      </View>
                      <View style={styles.ratioBarTrack}>
                        <View style={[styles.ratioLikesBar, { width: `${likePercent}%` }]} />
                        <View style={[styles.ratioSkipsBar, { width: `${skipPercent}%` }]} />
                      </View>
                    </View>
                  );
                })
              ) : (
                <View style={styles.emptyBreakdown}>
                  <Star size={24} color="#7C7890" style={{ marginBottom: 8 }} />
                  <Text style={styles.emptyText}>No training interactions logged yet.</Text>
                  <Text style={styles.emptySub}>Enable the Personalization Agent to begin parsing content.</Text>
                </View>
              )}
            </View>
          </View>

        </ScrollView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#06030c',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#8E8A9F',
    fontSize: 14,
    marginTop: 15,
  },
  gradient: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1A1138',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#8E8A9F',
    marginTop: 4,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  summaryCard: {
    backgroundColor: '#1C0E3A',
    borderWidth: 1,
    borderColor: '#361E6F',
    borderRadius: 18,
    padding: 18,
    marginBottom: 20,
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  summaryTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#E1306C',
    letterSpacing: 1,
  },
  relevanceDiff: {
    fontSize: 34,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  summarySubtitle: {
    fontSize: 12,
    color: '#A9A5C0',
    marginTop: 6,
    lineHeight: 18,
  },
  card: {
    backgroundColor: '#130C2E',
    borderWidth: 1,
    borderColor: '#251F4B',
    borderRadius: 18,
    padding: 18,
    marginBottom: 20,
  },
  chartTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  chartSubtitle: {
    fontSize: 11,
    color: '#767389',
    marginBottom: 16,
  },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 150,
    paddingTop: 15,
    paddingHorizontal: 10,
  },
  chartCol: {
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 3,
  },
  chartBarTrack: {
    height: '100%',
    width: '100%',
    backgroundColor: '#0A051C',
    borderRadius: 8,
    justifyContent: 'flex-end',
    overflow: 'visible',
  },
  chartBar: {
    width: '100%',
    borderRadius: 8,
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingTop: 4,
  },
  barLabelVal: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#FFFFFF',
    position: 'absolute',
    top: -16,
  },
  barLabel: {
    fontSize: 10,
    color: '#767389',
    marginTop: 8,
    fontWeight: '600',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  breakdownList: {
    marginTop: 10,
  },
  topicRow: {
    marginBottom: 14,
  },
  topicHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  topicName: {
    fontSize: 12,
    color: '#C7C6D1',
    fontWeight: '600',
  },
  topicCounts: {
    fontSize: 11,
    color: '#7C7890',
  },
  ratioBarTrack: {
    height: 6,
    backgroundColor: '#1C153E',
    borderRadius: 3,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  ratioLikesBar: {
    height: '100%',
    backgroundColor: '#E1306C',
  },
  ratioSkipsBar: {
    height: '100%',
    backgroundColor: '#833AB4',
  },
  emptyBreakdown: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 30,
  },
  emptyText: {
    color: '#8E8A9F',
    fontSize: 13,
    fontWeight: '600',
  },
  emptySub: {
    color: '#535064',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 4,
  },
});
