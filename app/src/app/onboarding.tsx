import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { ArrowRight, Sparkles, FilterX } from 'lucide-react-native';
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

export default function OnboardingScreen() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  
  const [selectedBoosts, setSelectedBoosts] = useState<string[]>(['Technology', 'Artificial Intelligence', 'Startups']);
  const [selectedReduces, setSelectedReduces] = useState<string[]>(['Gaming', 'Gossip', 'Ads']);
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  const toggleBoost = (topic: string) => {
    if (selectedBoosts.includes(topic)) {
      setSelectedBoosts(selectedBoosts.filter(t => t !== topic));
    } else {
      setSelectedBoosts([...selectedBoosts, topic]);
      // Remove from reduces if present
      setSelectedReduces(selectedReduces.filter(t => t !== topic));
    }
  };

  const toggleReduce = (topic: string) => {
    if (selectedReduces.includes(topic)) {
      setSelectedReduces(selectedReduces.filter(t => t !== topic));
    } else {
      setSelectedReduces([...selectedReduces, topic]);
      // Remove from boosts if present
      setSelectedBoosts(selectedBoosts.filter(t => t !== topic));
    }
  };

  const handleSubmit = async () => {
    if (!username.trim() || !email.trim()) {
      Alert.alert('Required', 'Please fill in both name and email.');
      return;
    }
    if (!email.includes('@')) {
      Alert.alert('Invalid Email', 'Please enter a valid email address.');
      return;
    }
    if (selectedBoosts.length === 0) {
      Alert.alert('Selection Required', 'Please select at least one topic to boost.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(`${API_URL}/onboarding`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username.trim(),
          email: email.trim(),
          boosts: selectedBoosts,
          reduces: selectedReduces,
        }),
      });
      const data = await response.json();
      if (data.success) {
        // Successfully onboarded, now redirect to Instagram connection screen
        router.replace('/(tabs)/connection');
      } else {
        Alert.alert('Error', data.error || 'Failed to save preferences.');
      }
    } catch (e) {
      console.error(e);
      Alert.alert('Network Error', 'Cannot connect to FeedFlow backend. Make sure your server is running.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#100824', '#06030c']}
        style={styles.gradient}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Preferences Setup</Text>
            <Text style={styles.subtitle}>Define what content you want to shape your Instagram feed.</Text>
          </View>

          {/* User Details */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>User Details</Text>
            <TextInput
              style={styles.input}
              placeholder="First Name / Username"
              placeholderTextColor="#68657B"
              value={username}
              onChangeText={setUsername}
            />
            <TextInput
              style={styles.input}
              placeholder="Email Address"
              placeholderTextColor="#68657B"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
          </View>

          {/* Boost Topics */}
          <View style={styles.card}>
            <View style={styles.sectionHeaderRow}>
              <Sparkles size={18} color="#FF3040" style={styles.sectionIcon} />
              <Text style={[styles.sectionTitle, { color: '#FFF' }]}>Boost Interests</Text>
            </View>
            <Text style={styles.sectionSubtitle}>Select topics to interact with more to train your feed.</Text>
            <View style={styles.chipGrid}>
              {AVAILABLE_BOOSTS.map(topic => {
                const isSelected = selectedBoosts.includes(topic);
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

          {/* Reduce Topics */}
          <View style={styles.card}>
            <View style={styles.sectionHeaderRow}>
              <FilterX size={18} color="#833AB4" style={styles.sectionIcon} />
              <Text style={[styles.sectionTitle, { color: '#FFF' }]}>Reduce Topics</Text>
            </View>
            <Text style={styles.sectionSubtitle}>Select topics you want to bypass or report as irrelevant.</Text>
            <View style={styles.chipGrid}>
              {AVAILABLE_REDUCES.map(topic => {
                const isSelected = selectedReduces.includes(topic);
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

          {/* Submit Button */}
          <TouchableOpacity style={styles.submitButton} onPress={handleSubmit} disabled={isSubmitting}>
            <LinearGradient
              colors={['#E1306C', '#C13584']}
              style={styles.submitGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              {isSubmitting ? (
                <ActivityIndicator size="small" color="#FFF" />
              ) : (
                <>
                  <Text style={styles.submitText}>Save & Link Account</Text>
                  <ArrowRight size={18} color="#FFF" style={styles.arrowIcon} />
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
  gradient: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 25,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  subtitle: {
    fontSize: 14,
    color: '#8E8A9F',
    marginTop: 6,
    lineHeight: 20,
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
    color: '#C6C4D2',
  },
  sectionSubtitle: {
    fontSize: 12,
    color: '#767389',
    marginBottom: 14,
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
  submitButton: {
    height: 52,
    borderRadius: 14,
    overflow: 'hidden',
    marginTop: 10,
  },
  submitGradient: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  arrowIcon: {
    marginLeft: 8,
  },
});
