import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Compass, ShieldCheck, HeartCrack, Activity, Zap } from 'lucide-react-native';
import { API_URL } from '@/constants/api';

const { width } = Dimensions.get('window');

const SLIDES = [
  {
    icon: <Compass color="#FF3040" size={54} />,
    title: 'Recapture Your Feed',
    desc: 'Take control of the Instagram recommendation algorithm. Define what you want to see, and let FeedFlow do the rest.',
  },
  {
    icon: <ShieldCheck color="#E1306C" size={54} />,
    title: 'Instagram Integration',
    desc: 'Securely link your Instagram account. Run in Simulation mode to explore or activate Real browser automation.',
  },
  {
    icon: <Zap color="#FCAF45" size={54} />,
    title: 'Boost Preferences',
    desc: 'Select interests like Tech, AI, and Startups to boost. We will automatically interact with positive content to train your feed.',
  },
  {
    icon: <HeartCrack color="#833AB4" size={54} />,
    title: 'Filter Noise',
    desc: 'Define topics to reduce (like Gossip, Gaming, or Ads). FeedFlow bypasses or flags them, pushing them out of your feed.',
  },
  {
    icon: <Activity color="#405DE6" size={54} />,
    title: 'Live Personalization Logs',
    desc: 'Watch the agent train your feed in real-time through a live console and monitor your personalization relevance over time.',
  },
];

export default function IndexLandingScreen() {
  const [slideIndex, setSlideIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  // Check backend state on load
  useEffect(() => {
    async function checkUserState() {
      try {
        const res = await fetch(`${API_URL}/user`);
        const data = await res.json();
        if (data.success && data.user) {
          if (data.user.ig_username) {
            console.log('Redirecting existing user to dashboard...');
            router.replace('/(tabs)/dashboard');
          } else {
            console.log('User onboarded but no IG connection, sending to connect...');
            router.replace('/(tabs)/connection');
          }
        } else {
          setIsLoading(false);
        }
      } catch (e) {
        console.warn('Backend checking failed, showing landing slides:', e);
        setIsLoading(false);
      }
    }
    checkUserState();
  }, []);

  const handleNext = () => {
    if (slideIndex < SLIDES.length - 1) {
      setSlideIndex(slideIndex + 1);
    } else {
      router.replace('/onboarding');
    }
  };

  const handleSkip = () => {
    router.replace('/onboarding');
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#E1306C" />
        <Text style={styles.loadingText}>Syncing FeedFlow Engine...</Text>
      </View>
    );
  }

  const currentSlide = SLIDES[slideIndex];

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#140b2b', '#06030c']}
        style={styles.gradient}
      >
        {/* Glow decoration */}
        <View style={styles.glowOrb} />

        {/* Top Header */}
        <View style={styles.header}>
          <Text style={styles.logoText}>FeedFlow</Text>
          <Text style={styles.tagline}>Train your Instagram algorithm.</Text>
        </View>

        {/* Slide Content */}
        <View style={styles.slideContainer}>
          <View style={styles.iconCircle}>
            {currentSlide.icon}
          </View>
          <Text style={styles.slideTitle}>{currentSlide.title}</Text>
          <Text style={styles.slideDesc}>{currentSlide.desc}</Text>
        </View>

        {/* Slider Indicator */}
        <View style={styles.indicatorRow}>
          {SLIDES.map((_, index) => (
            <View
              key={index}
              style={[
                styles.indicator,
                index === slideIndex && styles.indicatorActive,
              ]}
            />
          ))}
        </View>

        {/* Bottom actions */}
        <View style={styles.footer}>
          <TouchableOpacity style={styles.button} onPress={handleNext}>
            <LinearGradient
              colors={['#833AB4', '#E1306C', '#FCAF45']}
              style={styles.btnGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.buttonText}>
                {slideIndex === SLIDES.length - 1 ? 'Start Customizing' : 'Continue'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>

          {slideIndex < SLIDES.length - 1 && (
            <TouchableOpacity style={styles.skipBtn} onPress={handleSkip}>
              <Text style={styles.skipText}>Skip Onboarding</Text>
            </TouchableOpacity>
          )}
        </View>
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
    fontWeight: '500',
  },
  gradient: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'space-between',
    paddingTop: 80,
    paddingBottom: 50,
  },
  glowOrb: {
    position: 'absolute',
    top: 150,
    right: -40,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(225, 48, 108, 0.12)',
    filter: 'blur(60px)',
  },
  header: {
    alignItems: 'center',
  },
  logoText: {
    fontSize: 38,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 2,
    textShadowColor: 'rgba(225, 48, 108, 0.4)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 15,
  },
  tagline: {
    fontSize: 13,
    color: '#9E9AA7',
    marginTop: 6,
    textAlign: 'center',
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  slideContainer: {
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  iconCircle: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: 'rgba(25, 15, 50, 0.8)',
    borderWidth: 1,
    borderColor: '#3D2F75',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
    shadowColor: '#E1306C',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  slideTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 12,
  },
  slideDesc: {
    fontSize: 14,
    color: '#B0AEC6',
    textAlign: 'center',
    lineHeight: 22,
  },
  indicatorRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 10,
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#2E2754',
    marginHorizontal: 5,
  },
  indicatorActive: {
    backgroundColor: '#E1306C',
    width: 24,
  },
  footer: {
    alignItems: 'center',
    width: '100%',
  },
  button: {
    width: '100%',
    height: 52,
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#E1306C',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },
  btnGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  skipBtn: {
    marginTop: 18,
    paddingVertical: 6,
  },
  skipText: {
    color: '#8E8A9F',
    fontSize: 13,
    fontWeight: '600',
  },
});
