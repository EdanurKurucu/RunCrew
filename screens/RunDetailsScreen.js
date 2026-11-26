import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Button,
  Alert,
  Linking,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ref, get, set, remove } from 'firebase/database';
import MapView, { Marker } from 'react-native-maps';

import { db } from '../database/firebase';
import styles from '../styles';

export default function RunDetailsScreen({ route }) {
  const { run } = route.params;

  const [joined, setJoined] = useState(false);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState(null);

  const hasCoordinates =
    run.latitude != null &&
    run.longitude != null &&
    Number.isFinite(Number(run.latitude)) &&
    Number.isFinite(Number(run.longitude));

  const latitude = Number(run.latitude);
  const longitude = Number(run.longitude);

  useEffect(() => {
    let screenIsOpen = true;

    const loadParticipation = async () => {
      try {
        let savedUserId = await AsyncStorage.getItem('runcrewUserId');

        if (!savedUserId) {
          savedUserId = `runner_${Date.now()}_${Math.random()
            .toString(36)
            .slice(2)}`;

          await AsyncStorage.setItem('runcrewUserId', savedUserId);
        }

        if (!screenIsOpen) return;
        setUserId(savedUserId);

        const participantRef = ref(
          db,
          `Participants/${run.id}/${savedUserId}`
        );
        const participantSnapshot = await get(participantRef);

        const savedActivities = await AsyncStorage.getItem('myActivities');
        const activities = savedActivities
          ? JSON.parse(savedActivities)
          : [];

        const isJoinedLocally = activities.some(
          (activity) => activity.id === run.id
        );

        if (screenIsOpen) {
          setJoined(participantSnapshot.exists() || isJoinedLocally);
        }
      } catch (error) {
        console.log('Fejl ved hentning af tilmelding:', error);
        Alert.alert('Fejl', 'Kunne ikke hente din tilmelding.');
      } finally {
        if (screenIsOpen) setLoading(false);
      }
    };

    loadParticipation();

    return () => {
      screenIsOpen = false;
    };
  }, [run.id]);

  const handleParticipation = async () => {
    if (loading || !userId) return;

    setLoading(true);

    try {
      const savedActivities = await AsyncStorage.getItem('myActivities');
      let activities = savedActivities
        ? JSON.parse(savedActivities)
        : [];

      const participantRef = ref(
        db,
        `Participants/${run.id}/${userId}`
      );

      if (joined) {
        await remove(participantRef);

        activities = activities.filter(
          (activity) => activity.id !== run.id
        );

        await AsyncStorage.setItem(
          'myActivities',
          JSON.stringify(activities)
        );

        setJoined(false);
        Alert.alert('Afmeldt', 'Du har afmeldt aktiviteten.');
      } else {
        await set(participantRef, {
          userId,
          activityId: run.id,
          activityTitle: run.title,
          joinedAt: new Date().toISOString(),
        });

        const alreadySaved = activities.some(
          (activity) => activity.id === run.id
        );

        if (!alreadySaved) {
          activities.push(run);
        }

        await AsyncStorage.setItem(
          'myActivities',
          JSON.stringify(activities)
        );

        setJoined(true);
        Alert.alert('Tilmeldt', 'Du er nu tilmeldt aktiviteten!');
      }
    } catch (error) {
      console.log('Fejl ved gemning af tilmelding:', error);
      Alert.alert('Fejl', 'Tilmeldingen kunne ikke gemmes. Prøv igen.');
    } finally {
      setLoading(false);
    }
  };

  const openDirections = async () => {
    const destination = encodeURIComponent(`${latitude},${longitude}`);
    const url =
      `https://www.google.com/maps/dir/?api=1&destination=${destination}`;

    try {
      await Linking.openURL(url);
    } catch (error) {
      Alert.alert('Fejl', 'Kunne ikke åbne rutevejledningen.');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{run.title}</Text>

      <View style={styles.card}>
        <Text style={styles.text}>Aktivitet: {run.type}</Text>
        <Text style={styles.text}>Tempo: {run.pace}</Text>
        {run.distance ? (
          <Text style={styles.text}>Distance: {run.distance}</Text>
        ) : null}
        <Text style={styles.text}>Område: {run.location}</Text>
        <Text style={styles.text}>Tidspunkt: {run.time}</Text>

        {hasCoordinates ? (
          <>
            <View style={mapStyles.mapContainer}>
              <MapView
                style={mapStyles.map}
                initialRegion={{
                  latitude,
                  longitude,
                  latitudeDelta: 0.01,
                  longitudeDelta: 0.01,
                }}
              >
                <Marker
                  coordinate={{ latitude, longitude }}
                  title="Mødested"
                  description={run.location}
                />
              </MapView>
            </View>

            <Button
              title="Find vej"
              onPress={openDirections}
              color="#1B4332"
            />
          </>
        ) : (
          <Text style={styles.text}>
            Der er ikke valgt et mødested på kortet for denne aktivitet.
          </Text>
        )}

        <Button
          title={
            loading
              ? 'Indlæser...'
              : joined
                ? 'Afmeld aktivitet'
                : 'Deltag'
          }
          onPress={handleParticipation}
          disabled={loading}
          color="#1B4332"
        />
      </View>
    </View>
  );
}

const mapStyles = {
  mapContainer: {
    height: 220,
    width: '100%',
    overflow: 'hidden',
    borderRadius: 10,
    marginVertical: 10,
  },
  map: {
    flex: 1,
  },
};
