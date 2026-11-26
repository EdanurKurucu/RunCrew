import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import styles from '../styles';

export default function HomeScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <View style={homeStyles.hero}>
        <Text style={homeStyles.brand}>RunCrew</Text>

        <View style={homeStyles.eyebrow}>
          <Text style={homeStyles.eyebrowText}>LØB SAMMEN, NÅR DET PASSER DIG</Text>
        </View>

        <Text style={homeStyles.title}>Find din næste løbetur</Text>
        <Text style={homeStyles.subtitle}>
          Mød andre i dit område, og find en løbe- eller gåtur, der passer til
          dit tempo og din hverdag.
        </Text>

        <View style={homeStyles.tags}>
          <Text style={homeStyles.tag}>Løb</Text>
          <Text style={homeStyles.dot}>·</Text>
          <Text style={homeStyles.tag}>Gåture</Text>
          <Text style={homeStyles.dot}>·</Text>
          <Text style={homeStyles.tag}>Lokalt fællesskab</Text>
        </View>
      </View>

      <View style={homeStyles.actions}>
        <Pressable
          style={({ pressed }) => [
            homeStyles.primaryButton,
            pressed && homeStyles.pressedButton,
          ]}
          onPress={() => navigation.navigate('Runs')}
          accessibilityRole="button"
        >
          <Text style={homeStyles.primaryButtonText}>Se aktiviteter</Text>
          <Text style={homeStyles.arrow}>›</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            homeStyles.secondaryButton,
            pressed && homeStyles.pressedButton,
          ]}
          onPress={() => navigation.navigate('MyActivities')}
          accessibilityRole="button"
        >
          <Text style={homeStyles.secondaryButtonText}>Mine aktiviteter</Text>
        </Pressable>
      </View>
    </View>
  );
}

const homeStyles = StyleSheet.create({
  hero: {
    backgroundColor: '#E7F0E6',
    borderRadius: 24,
    padding: 24,
    marginTop: 18,
    marginBottom: 22,
  },
  brand: {
    color: '#173E2D',
    fontSize: 25,
    fontWeight: '800',
    letterSpacing: -0.4,
    marginBottom: 16,
  },
  eyebrow: {
    alignSelf: 'flex-start',
    backgroundColor: '#D6E6D5',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 7,
    marginBottom: 22,
  },
  eyebrowText: {
    color: '#315B43',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  title: {
    color: '#173E2D',
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '800',
    letterSpacing: -0.7,
    marginBottom: 12,
  },
  subtitle: {
    color: '#53685A',
    fontSize: 16,
    lineHeight: 24,
  },
  tags: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginTop: 22,
  },
  tag: {
    color: '#315B43',
    fontSize: 13,
    fontWeight: '700',
  },
  dot: {
    color: '#8AA38F',
    fontSize: 18,
    marginHorizontal: 8,
  },
  actions: {
    gap: 12,
  },
  primaryButton: {
    minHeight: 58,
    borderRadius: 16,
    backgroundColor: '#1B4332',
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  arrow: {
    color: '#FFFFFF',
    fontSize: 28,
    lineHeight: 30,
  },
  secondaryButton: {
    minHeight: 56,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#B7CCBA',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    color: '#1B4332',
    fontSize: 16,
    fontWeight: '700',
  },
  pressedButton: {
    opacity: 0.82,
  },
});
