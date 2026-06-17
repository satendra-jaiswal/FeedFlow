import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Link, Unlink, CheckCircle2, ShieldAlert, Sparkles, HelpCircle } from 'lucide-react-native';
import { API_URL } from '@/constants/api';

export default function ConnectionScreen() {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [user, setUser] = useState<any>(null);

  const [igUsername, setIgUsername] = useState('');
  const [igPassword, setIgPassword] = useState('');
  const [mode, setMode] = useState<'Simulation' | 'Real'>('Simulation');

  const fetchConnectionStatus = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/user`);
      const json = await res.json();
      if (json.success && json.user) {
        setUser(json.user);
        if (json.user.ig_username) {
          setIgUsername(json.user.ig_username);
          setMode(json.user.mode || 'Simulation');
        }
      }
    } catch (e) {
      console.warn('Error fetching connection status:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConnectionStatus();
  }, []);

  const handleConnect = async () => {
    if (!igUsername.trim()) {
      Alert.alert('Required', 'Please enter your Instagram username.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/connect`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ig_username: igUsername.trim(),
          ig_password: igPassword.trim() || 'demo123',
          mode: mode,
        }),
      });
      const json = await res.json();
      if (json.success) {
        Alert.alert('Linked', `Linked to @${igUsername} in ${mode} Mode.`);
        fetchConnectionStatus();
      } else {
        Alert.alert('Failed', 'Could not establish connection link.');
      }
    } catch (e) {
      console.error(e);
      Alert.alert('Network Error', 'Backend server is not responding.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDisconnect = async () => {
    Alert.alert(
      'Disconnect Instagram',
      'Are you sure you want to disconnect your Instagram profile? This will pause all customization activities.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Disconnect',
          style: 'destructive',
          onPress: async () => {
            setSubmitting(true);
            try {
              const res = await fetch(`${API_URL}/disconnect`, { method: 'POST' });
              const json = await res.json();
              if (json.success) {
                setIgUsername('');
                setIgPassword('');
                fetchConnectionStatus();
              }
            } catch (e) {
              console.error(e);
              Alert.alert('Error', 'Connection failed.');
            } finally {
              setSubmitting(false);
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#E1306C" />
        <Text style={styles.loadingText}>Syncing Connection Portal...</Text>
      </View>
    );
  }

  const isConnected = user && user.ig_username;

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#100824', '#06030c']} style={styles.gradient}>
        
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Instagram Connection</Text>
          <Text style={styles.headerSubtitle}>Authenticate and bind your personalization client.</Text>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          {/* Status Banner */}
          <View style={[styles.statusCard, isConnected ? styles.cardConnected : styles.cardDisconnected]}>
            <View style={styles.statusRow}>
              {isConnected ? (
                <>
                  <CheckCircle2 size={30} color="#00FF66" style={styles.statusIcon} />
                  <View>
                    <Text style={styles.statusText}>Feed Personalizer Bound</Text>
                    <Text style={styles.statusSub}>Active Profile: @{user.ig_username}</Text>
                    <Text style={styles.statusSub}>Method: {user.mode || 'Simulation'}</Text>
                  </View>
                </>
              ) : (
                <>
                  <ShieldAlert size={30} color="#FF4A5A" style={styles.statusIcon} />
                  <View>
                    <Text style={styles.statusText}>Connection Offline</Text>
                    <Text style={styles.statusSub}>No active Instagram account connected.</Text>
                  </View>
                </>
              )}
            </View>
          </View>

          {/* Connection Interface */}
          {!isConnected ? (
            <View style={styles.authCard}>
              <Text style={styles.cardTitle}>Bind Account Credentials</Text>
              <Text style={styles.cardSubtitle}>
                Link your account to initialize feed optimization.
              </Text>

              {/* Username input */}
              <TextInput
                style={styles.input}
                placeholder="Instagram Username"
                placeholderTextColor="#68657B"
                value={igUsername}
                onChangeText={setIgUsername}
                autoCapitalize="none"
              />

              {/* Password input */}
              <TextInput
                style={styles.input}
                placeholder="Instagram Password (Optional for Sim)"
                placeholderTextColor="#68657B"
                secureTextEntry
                value={igPassword}
                onChangeText={setIgPassword}
                autoCapitalize="none"
              />

              {/* Mode Select */}
              <Text style={styles.selectorLabel}>Select Automation Profile</Text>
              
              <View style={styles.modeRow}>
                <TouchableOpacity
                  style={[styles.modeBtn, mode === 'Simulation' && styles.modeBtnActive]}
                  onPress={() => setMode('Simulation')}
                >
                  <Sparkles size={16} color={mode === 'Simulation' ? '#FFF' : '#8E8A9F'} style={{ marginRight: 6 }} />
                  <Text style={[styles.modeBtnText, mode === 'Simulation' && styles.modeBtnTextActive]}>
                    Simulation
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.modeBtn, mode === 'Real' && styles.modeBtnActive]}
                  onPress={() => setMode('Real')}
                >
                  <Link size={16} color={mode === 'Real' ? '#FFF' : '#8E8A9F'} style={{ marginRight: 6 }} />
                  <Text style={[styles.modeBtnText, mode === 'Real' && styles.modeBtnTextActive]}>
                    Browser Mode
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Informative text based on mode */}
              <View style={styles.infoBox}>
                <HelpCircle size={14} color="#8E8A9F" style={{ marginRight: 6, marginTop: 2 }} />
                <Text style={styles.infoText}>
                  {mode === 'Simulation' 
                    ? 'Recommended. Simulated agent interacts with typical feed posts under selected interests, generating visual terminal logs and metric charts instantly.'
                    : 'Launches a secure backend Puppeteer browser instance. Subject to Instagram device security checks (CAPTCHAs/2FAs). Fallback proxy applies.'
                  }
                </Text>
              </View>

              {/* Connect Button */}
              <TouchableOpacity style={styles.actionBtn} onPress={handleConnect} disabled={submitting}>
                <LinearGradient
                  colors={['#E1306C', '#C13584']}
                  style={styles.btnGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  {submitting ? (
                    <ActivityIndicator size="small" color="#FFF" />
                  ) : (
                    <>
                      <Link size={16} color="#FFF" style={{ marginRight: 8 }} />
                      <Text style={styles.actionBtnText}>Connect Instagram</Text>
                    </>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </View>
          ) : (
            /* Disconnect view */
            <View style={styles.authCard}>
              <Text style={styles.cardTitle}>Active Connection Details</Text>
              <Text style={styles.cardSubtitle}>
                FeedFlow is currently training the feed for @{user.ig_username}.
              </Text>
              
              <View style={styles.detailsList}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailName}>Connected Handle</Text>
                  <Text style={styles.detailValue}>@{user.ig_username}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailName}>Automation Mode</Text>
                  <Text style={styles.detailValue}>{user.mode || 'Simulation'}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailName}>Last Sync</Text>
                  <Text style={styles.detailValue}>
                    {user.last_sync ? new Date(user.last_sync).toLocaleString() : 'Pending first cycle'}
                  </Text>
                </View>
              </View>

              <TouchableOpacity style={styles.disconnectBtn} onPress={handleDisconnect} disabled={submitting}>
                {submitting ? (
                  <ActivityIndicator size="small" color="#FF4A5A" />
                ) : (
                  <>
                    <Unlink size={16} color="#FF4A5A" style={{ marginRight: 8 }} />
                    <Text style={styles.disconnectBtnText}>Disconnect Account</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          )}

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
  statusCard: {
    borderRadius: 18,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
  },
  cardConnected: {
    backgroundColor: 'rgba(0, 255, 102, 0.05)',
    borderColor: '#00FF66',
  },
  cardDisconnected: {
    backgroundColor: 'rgba(255, 74, 90, 0.05)',
    borderColor: '#FF4A5A',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusIcon: {
    marginRight: 16,
  },
  statusText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  statusSub: {
    fontSize: 12,
    color: '#8E8A9F',
    marginTop: 2,
  },
  authCard: {
    backgroundColor: '#130C2E',
    borderWidth: 1,
    borderColor: '#251F4B',
    borderRadius: 18,
    padding: 20,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 12,
    color: '#8E8A9F',
    marginBottom: 18,
  },
  input: {
    backgroundColor: '#1C153E',
    borderWidth: 1,
    borderColor: '#2E2757',
    borderRadius: 12,
    paddingHorizontal: 15,
    height: 48,
    color: '#FFFFFF',
    fontSize: 14,
    marginBottom: 12,
  },
  selectorLabel: {
    fontSize: 13,
    color: '#8E8A9F',
    fontWeight: '600',
    marginTop: 8,
    marginBottom: 10,
  },
  modeRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  modeBtn: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#1C153E',
    borderWidth: 1,
    borderColor: '#2E2757',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  modeBtnActive: {
    backgroundColor: '#E1306C',
    borderColor: '#E1306C',
  },
  modeBtnText: {
    fontSize: 13,
    color: '#8E8A9F',
    fontWeight: '600',
  },
  modeBtnTextActive: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#0F0922',
    borderWidth: 1,
    borderColor: '#20153D',
    borderRadius: 10,
    padding: 10,
    marginBottom: 20,
  },
  infoText: {
    fontSize: 11,
    color: '#8E8A9F',
    lineHeight: 16,
    flex: 1,
  },
  actionBtn: {
    height: 48,
    borderRadius: 12,
    overflow: 'hidden',
  },
  btnGradient: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  detailsList: {
    marginVertical: 15,
    backgroundColor: '#0F0922',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#20153D',
    padding: 14,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#20153D',
  },
  detailName: {
    fontSize: 12,
    color: '#8E8A9F',
  },
  detailValue: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  disconnectBtn: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FF4A5A',
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    marginTop: 10,
    backgroundColor: 'rgba(255, 74, 90, 0.03)',
  },
  disconnectBtnText: {
    color: '#FF4A5A',
    fontSize: 14,
    fontWeight: 'bold',
  },
});
