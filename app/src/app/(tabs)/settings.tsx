import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { User, Shield, Gauge, RotateCcw, ChevronRight, Lock } from 'lucide-react-native';
import { API_URL } from '@/constants/api';
import { router } from 'expo-router';

export default function SettingsScreen() {
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [speed, setSpeed] = useState<string>('Normal');

  const fetchUserData = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/user`);
      const json = await res.json();
      if (json.success && json.user) {
        setUser(json.user);
        setSpeed(json.user.speed_preset || 'Normal');
      }
    } catch (e) {
      console.warn('Error fetching user for settings:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserData();
  }, []);

  const handleSpeedChange = async (selectedSpeed: string) => {
    if (!user) return;
    setUpdating(true);
    try {
      const res = await fetch(`${API_URL}/automation/toggle`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          active: user.automation_active === 1,
          speed_preset: selectedSpeed,
        }),
      });
      const json = await res.json();
      if (json.success) {
        setSpeed(selectedSpeed);
        setUser((prev: any) => ({ ...prev, speed_preset: selectedSpeed }));
        Alert.alert('Speed Updated', `Personalizer interval set to ${selectedSpeed} speed.`);
      }
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'Failed to update speed preset.');
    } finally {
      setUpdating(false);
    }
  };

  const handleResetProfile = () => {
    Alert.alert(
      'Reset Profile & Database',
      'This will clear your account settings, preferences, and all activity logs. You will need to complete onboarding again. Proceed?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset Everything',
          style: 'destructive',
          onPress: async () => {
            setUpdating(true);
            try {
              // Disconnect and let server reset
              await fetch(`${API_URL}/disconnect`, { method: 'POST' });
              // Simple redirect to onboarding triggers user profile recreation
              router.replace('/');
            } catch (e) {
              console.error(e);
              Alert.alert('Error', 'Reset failed.');
            } finally {
              setUpdating(false);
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
        <Text style={styles.loadingText}>Syncing Settings Console...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#100824', '#06030c']} style={styles.gradient}>
        
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>System Settings</Text>
          <Text style={styles.headerSubtitle}>Manage profiles, sync parameters, and privacy controls.</Text>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          {/* Profile Section */}
          <View style={styles.card}>
            <View style={styles.sectionHeaderRow}>
              <User size={16} color="#E1306C" style={styles.sectionIcon} />
              <Text style={styles.cardTitle}>Profile Information</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoName}>Username</Text>
              <Text style={styles.infoVal}>{user?.username || 'tester'}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoName}>Email Address</Text>
              <Text style={styles.infoVal}>{user?.email || 'tester@feedflow.ai'}</Text>
            </View>
          </View>

          {/* Speed Presets Control */}
          <View style={styles.card}>
            <View style={styles.sectionHeaderRow}>
              <Gauge size={16} color="#833AB4" style={styles.sectionIcon} />
              <Text style={styles.cardTitle}>Automation Sync Rate</Text>
            </View>
            <Text style={styles.sectionSubtitle}>
              Adjust how often the personalization agent scans posts and trains your algorithm.
            </Text>

            <View style={styles.presetsRow}>
              {['Slow', 'Normal', 'Rapid'].map(preset => {
                const isSelected = speed === preset;
                return (
                  <TouchableOpacity
                    key={preset}
                    style={[styles.presetBtn, isSelected && styles.presetBtnActive]}
                    onPress={() => handleSpeedChange(preset)}
                    disabled={updating}
                  >
                    <Text style={[styles.presetText, isSelected && styles.presetTextActive]}>
                      {preset}
                    </Text>
                    <Text style={styles.presetDetail}>
                      {preset === 'Slow' ? '30s' : preset === 'Normal' ? '15s' : '5s'}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Privacy & Security */}
          <View style={styles.card}>
            <View style={styles.sectionHeaderRow}>
              <Shield size={16} color="#FCAF45" style={styles.sectionIcon} />
              <Text style={styles.cardTitle}>Privacy & Crawler Security</Text>
            </View>
            <TouchableOpacity style={styles.listItem}>
              <Text style={styles.listItemText}>Credentials Encryption Key</Text>
              <Lock size={14} color="#7C7890" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.listItem}>
              <Text style={styles.listItemText}>Clear Crawler Cookies & Cache</Text>
              <ChevronRight size={14} color="#7C7890" />
            </TouchableOpacity>
          </View>

          {/* Reset Action */}
          <View style={styles.card}>
            <View style={styles.sectionHeaderRow}>
              <RotateCcw size={16} color="#FF4A5A" style={styles.sectionIcon} />
              <Text style={[styles.cardTitle, { color: '#FF4A5A' }]}>Developer Options</Text>
            </View>
            <Text style={styles.sectionSubtitle}>
              Clear local SQLite databases and re-trigger onboarding questionnaires.
            </Text>
            
            <TouchableOpacity style={styles.resetBtn} onPress={handleResetProfile} disabled={updating}>
              <Text style={styles.resetBtnText}>Factory Reset Application</Text>
            </TouchableOpacity>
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
  card: {
    backgroundColor: '#130C2E',
    borderWidth: 1,
    borderColor: '#251F4B',
    borderRadius: 18,
    padding: 18,
    marginBottom: 20,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionIcon: {
    marginRight: 8,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  sectionSubtitle: {
    fontSize: 11,
    color: '#767389',
    marginBottom: 14,
    lineHeight: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#1A133B',
  },
  infoName: {
    fontSize: 13,
    color: '#8E8A9F',
  },
  infoVal: {
    fontSize: 13,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  presetsRow: {
    flexDirection: 'row',
    marginTop: 6,
  },
  presetBtn: {
    flex: 1,
    backgroundColor: '#1C153E',
    borderWidth: 1,
    borderColor: '#2E2757',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
    marginRight: 8,
  },
  presetBtnActive: {
    backgroundColor: '#E1306C',
    borderColor: '#E1306C',
  },
  presetText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#8E8A9F',
  },
  presetTextActive: {
    color: '#FFFFFF',
  },
  presetDetail: {
    fontSize: 10,
    color: '#7C7890',
    marginTop: 2,
  },
  listItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1A133B',
  },
  listItemText: {
    fontSize: 13,
    color: '#C7C6D1',
  },
  resetBtn: {
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FF4A5A',
    backgroundColor: 'rgba(255, 74, 90, 0.03)',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 6,
  },
  resetBtnText: {
    color: '#FF4A5A',
    fontSize: 13,
    fontWeight: 'bold',
  },
});
