import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  Button,
  Alert,
  Pressable,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { get, ref, remove } from 'firebase/database';

import { db } from '../database/firebase';
import styles from '../styles';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function MyActivitiesScreen({ navigation }) {
  const [activities, setActivities] = useState([]);

  // Henter listen igen, hver gang skærmen åbnes
  useFocusEffect(
    useCallback(() => {
      let screenIsOpen = true;

      const loadActivities = async () => {
        try {
          const userId = await AsyncStorage.getItem('runcrewUserId');

          if (!userId) {
            if (screenIsOpen) setActivities([]);
            return;
          }

          // Henter aktiviteter og tilmeldinger fra Firebase
          const [activitiesSnapshot, participantsSnapshot] =
            await Promise.all([
              get(ref(db, 'Activities')),
              get(ref(db, 'Participants')),
            ]);

          const allActivities = activitiesSnapshot.val() || {};
          const allParticipants = participantsSnapshot.val() || {};

          // Finder aktiviteter, hvor denne installation er tilmeldt
          const myActivities = Object.entries(allParticipants)
            .filter(([activityId, participants]) => {
              return participants?.[userId] && allActivities[activityId];
            })
            .map(([activityId]) => ({
              ...allActivities[activityId],
              id: activityId,
            }));

          if (screenIsOpen) setActivities(myActivities);
        } catch (error) {
          console.log('Fejl ved hentning af aktiviteter:', error);
          Alert.alert('Fejl', 'Kunne ikke hente dine aktiviteter.');
        }
      };

      loadActivities();

      return () => {
        screenIsOpen = false;
      };
    }, [])
  );

  const removeActivity = async (id) => {
    try {
      const userId = await AsyncStorage.getItem('runcrewUserId');

      if (!userId) {
        Alert.alert('Fejl', 'Kunne ikke finde din bruger.');
        return;
      }

      // Fjerner tilmeldingen fra Firebase
      await remove(ref(db, `Participants/${id}/${userId}`));

      // Opdaterer også den lokale liste, som bruges på detaljeskærmen
      const savedActivities = await AsyncStorage.getItem('myActivities');
      const localActivities = savedActivities
        ? JSON.parse(savedActivities)
        : [];

      const updatedLocalActivities = localActivities.filter(
        (activity) => activity.id !== id
      );

      await AsyncStorage.setItem(
        'myActivities',
        JSON.stringify(updatedLocalActivities)
      );

      setActivities((currentActivities) =>
        currentActivities.filter((activity) => activity.id !== id)
      );

      Alert.alert('Afmeldt', 'Aktiviteten er fjernet.');
    } catch (error) {
      console.log('Fejl ved afmelding:', error);
      Alert.alert('Fejl', 'Kunne ikke fjerne aktiviteten.');
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <Text style={styles.title}>Mine aktiviteter</Text>

      {activities.length === 0 ? (
        <Text style={styles.subtitle}>
          Du har endnu ikke tilmeldt dig nogen aktiviteter.
        </Text>
      ) : (
        <FlatList
          data={activities}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Pressable
                onPress={() =>
                  navigation.navigate('RunDetails', { run: item })
                }
                accessibilityRole="button"
                accessibilityLabel={`Se ${item.title} og kort`}
              >
                <Text style={styles.cardTitle}>{item.title}</Text>
                {item.distance ? (
                  <Text style={styles.text}>Distance: {item.distance}</Text>
                ) : null}
                <Text style={styles.text}>Tempo: {item.pace}</Text>
                <Text style={styles.text}>Område: {item.location}</Text>
                <Text style={styles.text}>Tidspunkt: {item.time}</Text>
                <Text style={styles.text}>Tryk for at se aktivitet og kort</Text>
              </Pressable>

              <Button
                title="Afmeld aktivitet"
                onPress={() => removeActivity(item.id)}
                color="#121B34"
              />
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}
