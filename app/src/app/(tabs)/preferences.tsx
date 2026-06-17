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
import { Sparkles, FilterX, Save, Check } from 'lucide-react-native';
import { API_URL } from '@/constants/api';

const AVAILABLE_BOOSTS = [
  'Technology',
  'Artificial Intelligence',
  'Startups',
  'Business',
  'Finance',
  'Fitness',
  'Health',
  'Education',
  'Travel',
];

const AVAILABLE_REDUCES = [
  'Gaming',
  'Gossip',
  'Politics',
  'Memes',
  'Ads',
  'Clickbait',
  'Reality TV',
  'Drama',
];

export default function PreferencesScreen() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const [boosts, setBoosts] = useState<string[]>([]);
  const [reduces, setReduces] = useState<string[]>([]);

  const fetchPreferences = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/user`);
      const json = await res.json();
      if (json.success && json.user) {
        setBoosts(json.user.boosts || []);
        setReduces(json.user.reduces || []);
      }
    } catch (e) {
      console.warn('Error loading preferences:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPreferences();
  }, []);

  const toggleBoost = (topic: string) => {
    setSavedSuccess(false);
    if (boosts.includes(topic)) {
      setBoosts(boosts.filter(t => t !== topic));
    } else {
      setBoosts([...boosts, topic]);
      setReduces(reduces.filter(t => t !== topic));
    }
  };

  const toggleReduce = (topic: string) => {
    setSavedSuccess(false);
    if (reduces.includes(topic)) {
      setReduces(reduces.filter(t => t !== topic));
    } else {
      setReduces([...reduces, topic]);
      setBoosts(boosts.filter(t => t !== topic));
    }
  };

  const handleSave = async () => {
    if (boosts.length === 0) {
      Alert.alert('Selection Required', 'Please select at least one topic to boost.');
      return;
    }

    setSaving(true);
    setSavedSuccess(false);
    try {
      const res = await fetch(`${API_URL}/preferences`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ boosts, reduces }),
      });
      const json = await res.json();
      if (json.success) {
        setSavedSuccess(true);
        // Reset indicator after 3 seconds
        setTimeout(() => setSavedSuccess(false), 3000);
      } else {
        Alert.alert('Error', 'Failed to save preferences.');
      }
    } catch (e) {
      console.error(e);
      Alert.alert('Network Error', 'Cannot connect to the server.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#E1306C" />
        <Text style={styles.loadingText}>Loading Preferences...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#100824', '#06030c']} style={styles.gradient}>
        
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Content Preferences</Text>
          <Text style={styles.headerSubtitle}>Customize what topics FeedFlow personalizes.</Text>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          {/* Boost Card */}
          <View style={styles.card}>
            <View style={styles.sectionHeaderRow}>
              <Sparkles size={18} color="#FF3040" style={styles.sectionIcon} />
              <Text style={styles.sectionTitle}>Boost Interests</Text>
            </View>
            <Text style={styles.sectionSubtitle}>Tap to add/remove topics to increase in your Instagram feed.</Text>
            <View style={styles.chipGrid}>
              {AVAILABLE_BOOSTS.map(topic => {
                const isSelected = boosts.includes(topic);
                return (
                  <TouchableOpacity
                    key={topic}
                    onPress={() => toggleBoost(topic)}
                    style={[
                      styles.chip,
                      isSelected ? styles.chipBoostActive : styles.chipInactive,
                    ]}
                  >
                    <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>
                      {isSelected ? `+ ${topic}` : topic}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Reduce Card */}
          <View style={styles.card}>
            <View style={styles.sectionHeaderRow}>
              <FilterX size={18} color="#833AB4" style={styles.sectionIcon} />
              <Text style={styles.sectionTitle}>Reduce Topics</Text>
            </View>
            <Text style={styles.sectionSubtitle}>Tap to select topics to filter out and fast-scroll past.</Text>
            <View style={styles.chipGrid}>
              {AVAILABLE_REDUCES.map(topic => {
                const isSelected = reduces.includes(topic);
                return (
                  <TouchableOpacity
                    key={topic}
                    onPress={() => toggleReduce(topic)}
                    style={[
                      styles.chip,
                      isSelected ? styles.chipReduceActive : styles.chipInactive,
                    ]}
                  >
                    <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>
                      {isSelected ? `- ${topic}` : topic}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Save Button */}
          <TouchableOpacity 
            style={[styles.saveBtn, savedSuccess && styles.saveBtnSuccess]} 
            onPress={handleSave} 
            disabled={saving}
          >
            <LinearGradient
              colors={savedSuccess ? ['#00B050', '#009040'] : ['#E1306C', '#C13584']}
              style={styles.saveGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              {saving ? (
                <ActivityIndicator size="small" color="#FFF" />
              ) : savedSuccess ? (
                <>
                  <Check size={18} color="#FFF" style={styles.btnIcon} />
                  <Text style={styles.saveBtnText}>Preferences Updated!</Text>
                </>
              ) : (
                <>
                  <Save size={18} color="#FFF" style={styles.btnIcon} />
                  <Text style={styles.saveBtnText}>Apply Preferences</Text>
                </>
              )}
            </LinearGradient>
          </TouchableOpacity>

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
    marginBottom: 4,
  },
  sectionIcon: {
    marginRight: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  sectionSubtitle: {
    fontSize: 12,
    color: '#767389',
    marginBottom: 14,
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    margin: 4,
    borderWidth: 1,
  },
  chipInactive: {
    backgroundColor: '#1C153E',
    borderColor: '#2E2757',
  },
  chipBoostActive: {
    backgroundColor: 'rgba(225, 48, 108, 0.15)',
    borderColor: '#E1306C',
  },
  chipReduceActive: {
    backgroundColor: 'rgba(131, 58, 180, 0.2)',
    borderColor: '#833AB4',
  },
  chipText: {
    color: '#8E8A9F',
    fontSize: 13,
    fontWeight: '500',
  },
  chipTextActive: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  saveBtn: {
    height: 52,
    borderRadius: 14,
    overflow: 'hidden',
    marginTop: 10,
    shadowColor: '#E1306C',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 5,
  },
  saveBtnSuccess: {
    shadowColor: '#00B050',
  },
  saveGradient: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  btnIcon: {
    marginRight: 8,
  },
});
