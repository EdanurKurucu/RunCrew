import React, { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, TextInput } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import styles from '../styles';

export default function ProfileScreen({ navigation }) {
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem('runcrewDisplayName')
      .then((savedName) => {
        if (active && savedName) setName(savedName);
      })
      .catch(() => {
        if (active) Alert.alert('Kunne ikke hente din profil');
      });
    return () => { active = false; };
  }, []);

  const saveProfile = async () => {
    const displayName = name.trim();
    if (!displayName || saving) return;
    setSaving(true);
    try {
      await AsyncStorage.setItem('runcrewDisplayName', displayName);
      navigation.goBack();
    } catch {
      Alert.alert('Kunne ikke gemme din profil', 'Prøv igen.');
      setSaving(false);
    }
  };

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Din RunCrew-profil</Text>
      <Text style={styles.subtitle}>
        Dit navn vises for andre, når du opretter en tur eller tilmelder dig.
      </Text>
      <TextInput
        accessibilityLabel="Visningsnavn"
        autoComplete="name"
        maxLength={60}
        style={styles.searchInput}
        placeholder="Dit visningsnavn"
        value={name}
        onChangeText={setName}
      />
      <Pressable
        accessibilityRole="button"
        disabled={!name.trim() || saving}
        onPress={saveProfile}
        style={[styles.primaryButton, (!name.trim() || saving) && styles.pressed]}
      >
        <Text style={styles.primaryButtonText}>Gem profil</Text>
      </Pressable>
    </ScrollView>
  );
}
