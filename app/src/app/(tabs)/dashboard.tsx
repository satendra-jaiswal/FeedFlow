import React, { useEffect, useState, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Switch,
  ActivityIndicator,
  Dimensions,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Play, Pause, RefreshCw, Terminal, Eye, Heart, Ban, Info, AlertTriangle } from 'lucide-react-native';
import { API_URL } from '@/constants/api';

const { width } = Dimensions.get('window');

interface LogEntry {
  id: number;
  action_type: string;
  topic: string;
  details: string;
  timestamp: string;
}

export default function DashboardScreen() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [toggleLoading, setToggleLoading] = useState(false);
  
  const scrollViewRef = useRef<ScrollView>(null);

  const fetchDashboardData = async (showLoading = false) => {
    if (showLoading) setLoading(true);
    try {
      const res = await fetch(`${API_URL}/dashboard`);
      const json = await res.json();
      if (json.success) {
        setData(json.dashboard);
      }
    } catch (e) {
      console.warn('Error fetching dashboard data:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Poll for live logs every 2.5 seconds when automation is active
  useEffect(() => {
    fetchDashboardData(true);
    
    const interval = setInterval(() => {
      // Quiet background refresh to stream logs
      fetchDashboardData(false);
    }, 2500);

    return () => clearInterval(interval);
  }, []);

  // Auto-scroll terminal logs to bottom when new logs arrive
  useEffect(() => {
    if (scrollViewRef.current) {
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 200);
    }
  }, [data?.logs]);

  const handleToggleAutomation = async () => {
    if (!data) return;
    setToggleLoading(true);
    try {
      const targetState = !data.automation_active;
      const res = await fetch(`${API_URL}/automation/toggle`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: targetState }),
      });
      const json = await res.json();
      if (json.success) {
        setData((prev: any) => ({
          ...prev,
          automation_active: json.automation_active,
          speed_preset: json.speed_preset
        }));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setToggleLoading(false);
    }
  };

  const getLogIcon = (type: string) => {
    switch (type) {
      case 'like':
        return <Heart size={12} color="#FF3040" style={styles.logTypeIcon} />;
      case 'comment':
        return <Heart size={12} color="#FF8000" style={styles.logTypeIcon} />;
      case 'report':
      case 'hide':
        return <Ban size={12} color="#833AB4" style={styles.logTypeIcon} />;
      case 'warning':
        return <AlertTriangle size={12} color="#FCAF45" style={styles.logTypeIcon} />;
      case 'error':
        return <AlertTriangle size={12} color="#FF3040" style={styles.logTypeIcon} />;
      case 'scroll':
        return <Eye size={12} color="#405DE6" style={styles.logTypeIcon} />;
      default:
        return <Info size={12} color="#00C8FF" style={styles.logTypeIcon} />;
    }
  };

  const formatTime = (isoString: string) => {
    if (!isoString) return '--:--';
    const date = new Date(isoString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  if (loading && !data) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#E1306C" />
        <Text style={styles.loadingText}>Loading Dashboard...</Text>
      </View>
    );
  }

  const hasIGConnected = data && data.ig_username;

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#100824', '#06030c']} style={styles.gradient}>
        
        {/* Top Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>FeedFlow Console</Text>
            {hasIGConnected ? (
              <Text style={styles.headerSubtitle}>Connected: @{data.ig_username}</Text>
            ) : (
              <Text style={[styles.headerSubtitle, { color: '#FF4A5A' }]}>Instagram Not Linked</Text>
            )}
          </View>
          <TouchableOpacity 
            style={styles.refreshBtn} 
            onPress={() => { setRefreshing(true); fetchDashboardData(false); }}
            disabled={refreshing}
          >
            <RefreshCw size={18} color="#FFF" style={refreshing ? styles.spinning : undefined} />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          {/* Main Status & Quick Actions */}
          <View style={styles.statusCard}>
            <View style={styles.scoreSection}>
              <View style={styles.circularProgress}>
                <Text style={styles.scoreText}>{data?.personalization_score || 50}%</Text>
                <Text style={styles.scoreSub}>Feed Relevance</Text>
              </View>
            </View>

            <View style={styles.controlsSection}>
              <Text style={styles.statusLabel}>
                Personalization Agent is {data?.automation_active ? 'ACTIVE' : 'PAUSED'}
              </Text>
              <Text style={styles.modeSubText}>
                Mode: {data?.mode || 'Simulation'} ({data?.speed_preset || 'Normal'} Speed)
              </Text>

              <TouchableOpacity 
                style={[
                  styles.toggleBtn, 
                  data?.automation_active ? styles.toggleBtnActive : styles.toggleBtnInactive
                ]} 
                onPress={handleToggleAutomation}
                disabled={toggleLoading || !hasIGConnected}
              >
                {toggleLoading ? (
                  <ActivityIndicator size="small" color="#FFF" />
                ) : data?.automation_active ? (
                  <>
                    <Pause size={18} color="#FFF" style={styles.controlIcon} />
                    <Text style={styles.toggleBtnText}>Pause Personalizer</Text>
                  </>
                ) : (
                  <>
                    <Play size={18} color="#FFF" style={styles.controlIcon} />
                    <Text style={styles.toggleBtnText}>Activate Personalizer</Text>
                  </>
                )}
              </TouchableOpacity>
              
              {!hasIGConnected && (
                <Text style={styles.warningHint}>* Please connect Instagram to start.</Text>
              )}
            </View>
          </View>

          {/* Metrics Row */}
          <View style={styles.metricsRow}>
            <View style={styles.metricCard}>
              <Text style={styles.metricVal}>{data?.total_actions || 0}</Text>
              <Text style={styles.metricLabel}>Total Actions</Text>
            </View>
            <View style={styles.metricCard}>
              <Text style={styles.metricVal}>
                {data?.last_activity_time ? formatTime(data.last_activity_time) : 'Never'}
              </Text>
              <Text style={styles.metricLabel}>Last Active</Text>
            </View>
          </View>

          {/* Live Crawler Console Terminal */}
          <View style={styles.terminalContainer}>
            <View style={styles.terminalHeader}>
              <Terminal size={14} color="#00FF66" style={{ marginRight: 6 }} />
              <Text style={styles.terminalTitle}>LIVE AUTOMATION LOGS</Text>
              <View style={styles.terminalIndicatorRow}>
                <View style={[
                  styles.liveIndicator, 
                  data?.automation_active ? styles.liveIndicatorActive : styles.liveIndicatorInactive
                ]} />
                <Text style={styles.liveIndicatorText}>
                  {data?.automation_active ? 'STREAMING' : 'OFFLINE'}
                </Text>
              </View>
            </View>
            
            <View style={styles.terminalBody}>
              <ScrollView 
                ref={scrollViewRef} 
                contentContainerStyle={styles.terminalScroll}
                nestedScrollEnabled={true}
              >
                {data?.logs && data.logs.length > 0 ? (
                  data.logs.map((log: LogEntry) => (
                    <View key={log.id} style={styles.logRow}>
                      <Text style={styles.logTime}>[{formatTime(log.timestamp)}]</Text>
                      {getLogIcon(log.action_type)}
                      <Text style={styles.logText}>
                        {log.details}
                      </Text>
                    </View>
                  ))
                ) : (
                  <View style={styles.emptyTerminal}>
                    <Text style={styles.emptyTerminalText}>Console initialized. Waiting for crawler...</Text>
                    <Text style={styles.emptyTerminalSub}>Toggle automation above to see interaction logs live.</Text>
                  </View>
                )}
              </ScrollView>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
    fontSize: 12,
    color: '#E1306C',
    fontWeight: '600',
    marginTop: 2,
  },
  refreshBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#1E143F',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2D1F5B',
  },
  spinning: {
    transform: [{ rotate: '45deg' }],
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  statusCard: {
    backgroundColor: '#130C2E',
    borderWidth: 1,
    borderColor: '#251F4B',
    borderRadius: 20,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  scoreSection: {
    marginRight: 20,
  },
  circularProgress: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 4,
    borderColor: '#E1306C',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#E1306C',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    backgroundColor: '#0B071E',
  },
  scoreText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  scoreSub: {
    fontSize: 8,
    color: '#8E8A9F',
    fontWeight: '700',
    textTransform: 'uppercase',
    marginTop: 2,
  },
  controlsSection: {
    flex: 1,
  },
  statusLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  modeSubText: {
    fontSize: 11,
    color: '#8E8A9F',
    marginTop: 4,
    marginBottom: 12,
  },
  toggleBtn: {
    height: 42,
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  toggleBtnActive: {
    backgroundColor: '#833AB4',
    shadowColor: '#833AB4',
  },
  toggleBtnInactive: {
    backgroundColor: '#E1306C',
    shadowColor: '#E1306C',
  },
  toggleBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
  },
  controlIcon: {
    marginRight: 6,
  },
  warningHint: {
    fontSize: 10,
    color: '#FF4A5A',
    marginTop: 8,
    fontWeight: '600',
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  metricCard: {
    flex: 1,
    backgroundColor: '#130C2E',
    borderWidth: 1,
    borderColor: '#251F4B',
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  metricVal: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  metricLabel: {
    fontSize: 11,
    color: '#7C7890',
    marginTop: 4,
    fontWeight: '600',
  },
  terminalContainer: {
    backgroundColor: '#05030A',
    borderWidth: 1,
    borderColor: '#251A49',
    borderRadius: 16,
    overflow: 'hidden',
    height: 280,
  },
  terminalHeader: {
    backgroundColor: '#0F0922',
    paddingHorizontal: 14,
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#20153D',
  },
  terminalTitle: {
    color: '#A29FB3',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1,
    flex: 1,
  },
  terminalIndicatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  liveIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  liveIndicatorActive: {
    backgroundColor: '#00FF66',
    shadowColor: '#00FF66',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
  },
  liveIndicatorInactive: {
    backgroundColor: '#7C7890',
  },
  liveIndicatorText: {
    color: '#7C7890',
    fontSize: 9,
    fontWeight: 'bold',
  },
  terminalBody: {
    flex: 1,
    padding: 12,
  },
  terminalScroll: {
    paddingBottom: 10,
  },
  logRow: {
    flexDirection: 'row',
    marginBottom: 8,
    alignItems: 'flex-start',
  },
  logTime: {
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    fontSize: 10,
    color: '#4B4764',
    marginRight: 6,
    marginTop: 2,
  },
  logTypeIcon: {
    marginRight: 6,
    marginTop: 3,
  },
  logText: {
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    fontSize: 11,
    color: '#C7C6D1',
    flex: 1,
    lineHeight: 15,
  },
  emptyTerminal: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
  },
  emptyTerminalText: {
    color: '#403D58',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    fontSize: 11,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  emptyTerminalSub: {
    color: '#2F2C43',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    fontSize: 10,
    textAlign: 'center',
    marginTop: 4,
  },
});
