import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  Pressable,
  Text,
  Button,
  Alert,
  Linking,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ref, get, onValue, set, remove } from 'firebase/database';
import MapView, { Marker } from 'react-native-maps';

import { db } from '../database/firebase';
import styles from '../styles';

export default function RunDetailsScreen({ route, navigation }) {
  const { run } = route.params;

  const [joined, setJoined] = useState(false);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState(null);
  const [participants, setParticipants] = useState(null);
  const [participantsUnavailable, setParticipantsUnavailable] = useState(false);

  useEffect(() => onValue(
    ref(db, `Participants/${run.id}`),
    (snapshot) => {
      setParticipants(Object.entries(snapshot.val() || {}));
      setParticipantsUnavailable(false);
    },
    () => setParticipantsUnavailable(true)
  ), [run.id]);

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
        const displayName = await AsyncStorage.getItem('runcrewDisplayName');
        if (!displayName) {
          navigation.navigate('Profile');
          return;
        }

        await set(participantRef, {
          displayName,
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
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 36 }}>
      <Text style={styles.title}>{run.title}</Text>

      <View style={styles.card}>
        <Text style={styles.text}>Aktivitet: {run.type}</Text>
        <Text style={styles.text}>Arrangør · {run.organizerName || 'Ikke angivet'}</Text>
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
              color="#121B34"
            />
          </>
        ) : (
          <Text style={styles.text}>
            Der er ikke valgt et mødested på kortet for denne aktivitet.
          </Text>
        )}

        <Text style={styles.cardTitle}>Tilmeldte</Text>
        {participantsUnavailable ? (
          <Text style={styles.text}>Deltagerlisten kunne ikke hentes.</Text>
        ) : participants === null ? (
          <Text style={styles.text}>Indlæser deltagere…</Text>
        ) : participants.length === 0 ? (
          <Text style={styles.text}>Ingen tilmeldte endnu.</Text>
        ) : (
          participants.map(([id, participant]) => (
            <Text key={id} style={styles.text}>{participant?.displayName || 'Deltager uden visningsnavn'}</Text>
          ))
        )}

        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: loading }}
          onPress={handleParticipation}
          disabled={loading}
          style={({ pressed }) => [mapStyles.joinButton, (pressed || loading) && styles.pressed]}
        >
          <Text style={mapStyles.joinText}>
            {loading ? 'Indlæser…' : joined ? 'Afmeld aktivitet' : 'Deltag'}
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const mapStyles = {
  joinButton: {
    backgroundColor: '#DAFC58',
    borderRadius: 14,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    padding: 12,
  },
  joinText: { color: '#121B34', fontSize: 17, fontWeight: '800' },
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
