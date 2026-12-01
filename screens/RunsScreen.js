import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Button,
  FlatList,
  TextInput,
  Modal,
  ScrollView,
  Pressable,
  Alert,
  Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import { onValue, push, ref } from 'firebase/database';

import { db } from '../database/firebase';
import styles from '../styles';
import Icon from '../components/Icon';
import { SafeAreaView } from 'react-native-safe-area-context';

const defaultRegion = {
  latitude: 55.6761,
  longitude: 12.5683,
  latitudeDelta: 0.12,
  longitudeDelta: 0.12,
};

export default function RunsScreen({ navigation }) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState(null);
  const [runs, setRuns] = useState([]);
  const [participantCounts, setParticipantCounts] = useState({});

  const [modalVisible, setModalVisible] = useState(false);
  const [activityType, setActivityType] = useState('Løb');
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [distance, setDistance] = useState('');
  const [pace, setPace] = useState('');
  const [time, setTime] = useState('');
  const [selectedCoordinates, setSelectedCoordinates] = useState(null);
  const [mapRegion, setMapRegion] = useState(defaultRegion);
  const [searchingArea, setSearchingArea] = useState(false);

  useEffect(() => {
    const unsubscribeActivities = onValue(
      ref(db, 'Activities'),
      (snapshot) => {
        const data = snapshot.val();

        if (!data) {
          setRuns([]);
          return;
        }

        const activityList = Object.entries(data).map(([id, activity]) => ({
          ...activity,
          id,
        }));

        setRuns(activityList);
      },
      (error) => {
        console.log('Fejl ved hentning af aktiviteter:', error);
      }
    );

    const unsubscribeParticipants = onValue(
      ref(db, 'Participants'),
      (snapshot) => {
        const data = snapshot.val() || {};
        const counts = {};

        Object.entries(data).forEach(([activityId, participants]) => {
          counts[activityId] = Object.keys(participants || {}).length;
        });

        setParticipantCounts(counts);
      },
      (error) => {
        console.log('Fejl ved hentning af deltagere:', error);
      }
    );

    return () => {
      unsubscribeActivities();
      unsubscribeParticipants();
    };
  }, []);

  const searchAreaOnMap = async () => {
    if (!location.trim()) {
      Alert.alert('Skriv et område', 'Skriv fx Nærum eller Søerne først.');
      return;
    }

    setSearchingArea(true);

    try {
      // Android kræver lokationstilladelse før geokodning
      if (Platform.OS === 'android') {
        const permission =
          await Location.requestForegroundPermissionsAsync();

        if (permission.status !== 'granted') {
          Alert.alert(
            'Tilladelse mangler',
            'RunCrew skal have lokationstilladelse for at søge efter området.'
          );
          return;
        }
      }

      const results = await Location.geocodeAsync(location.trim());

      if (!results || results.length === 0) {
        Alert.alert(
          'Område ikke fundet',
          'Prøv at skrive et mere præcist sted.'
        );
        return;
      }

      const result = results[0];
      const coordinates = {
        latitude: result.latitude,
        longitude: result.longitude,
      };

      setSelectedCoordinates(coordinates);
      setMapRegion({
        ...defaultRegion,
        ...coordinates,
      });
    } catch (error) {
      console.log('Fejl ved søgning efter område:', error);
      Alert.alert('Fejl', 'Kunne ikke finde området. Prøv igen.');
    } finally {
      setSearchingArea(false);
    }
  };

  const handleCreateActivity = async () => {
    if (
      !title.trim() ||
      !location.trim() ||
      !distance.trim() ||
      !pace.trim() ||
      !time.trim() ||
      !selectedCoordinates
    ) {
      Alert.alert(
        'Mangler oplysninger',
        'Udfyld felterne, og vælg et mødested på kortet.'
      );
      return;
    }

    const newActivity = {
      title: title.trim(),
      type: activityType,
      location: location.trim(),
      distance: `${distance.trim()} km`,
      pace: pace.trim(),
      time: time.trim(),
      latitude: selectedCoordinates.latitude,
      longitude: selectedCoordinates.longitude,
    };

    try {
      const organizerName = await AsyncStorage.getItem('runcrewDisplayName');
      if (!organizerName) {
        setModalVisible(false);
        navigation.navigate('Profile');
        return;
      }

      await push(ref(db, 'Activities'), { ...newActivity, organizerName });

      setTitle('');
      setLocation('');
      setDistance('');
      setPace('');
      setTime('');
      setActivityType('Løb');
      setSelectedCoordinates(null);
      setMapRegion(defaultRegion);
      setModalVisible(false);
    } catch (error) {
      console.log('Fejl ved oprettelse af aktivitet:', error);
      Alert.alert('Fejl', 'Aktiviteten kunne ikke gemmes. Prøv igen.');
    }
  };

  const searchText = search.toLocaleLowerCase('da-DK').trim();

  const filteredRuns = runs.filter((run) => {
    if (typeFilter && run.type !== typeFilter) return false;

    return (
      (run.title || '').toLocaleLowerCase('da-DK').includes(searchText) ||
      (run.type || '').toLocaleLowerCase('da-DK').includes(searchText) ||
      (run.distance || '').toLocaleLowerCase('da-DK').includes(searchText) ||
      (run.pace || '').toLocaleLowerCase('da-DK').includes(searchText) ||
      (run.time || '').toLocaleLowerCase('da-DK').includes(searchText) ||
      (run.location || '').toLocaleLowerCase('da-DK').includes(searchText)
    );
  });

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <Text style={[styles.title, screenStyles.title]}>Find en tur</Text>

      <View style={screenStyles.search}>
        <Icon name="search" size={21} />
        <TextInput
          style={screenStyles.searchText}
          accessibilityLabel="Søg efter område eller aktivitet"
          placeholder="Søg på område"
          placeholderTextColor="#53617A"
          value={search}
          onChangeText={setSearch}
          autoCorrect={false}
          clearButtonMode="while-editing"
        />
      </View>

      <View style={screenStyles.filters}>
        {[null, 'Løb', 'Gåtur'].map((type) => (
          <Pressable
            key={type ?? 'all'}
            accessibilityRole="button"
            accessibilityState={{ selected: typeFilter === type }}
            onPress={() => setTypeFilter(type)}
            style={[styles.accentPill, screenStyles.filter, typeFilter === type && screenStyles.activeFilter]}
          >
            <Text style={styles.accentPillText}>{type ?? 'Alle'}</Text>
          </Pressable>
        ))}
      </View>

      <Pressable
        style={({ pressed }) => [
          screenStyles.createButton,
          pressed && screenStyles.pressedButton,
        ]}
        onPress={() => {
          setSelectedCoordinates(null);
          setModalVisible(true);
        }}
        accessibilityRole="button"
      >
        <Text style={screenStyles.createButtonText}>＋  Opret tur</Text>
      </Pressable>

      <FlatList
        data={filteredRuns}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <Text style={styles.subtitle}>
            Ingen aktiviteter matcher din søgning.
          </Text>
        }
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.navigate('RunDetails', { run: item })}
            style={({ pressed }) => [
              styles.card,
              screenStyles.activityCard,
              item.type === 'Gåtur' && screenStyles.walkCard,
              pressed && styles.pressed,
            ]}
          >
            <View style={screenStyles.cardHeading}>
              <Text style={[styles.cardTitle, screenStyles.activityTitle]}>{item.title}</Text>
              <Text style={screenStyles.arrow} accessible={false}>›</Text>
            </View>
            <View style={screenStyles.meta}>
              <Icon name="calendar" size={18} />
              <Text style={screenStyles.metaText}>{item.time}</Text>
            </View>
            <View style={screenStyles.metrics}>
              {item.distance ? (
                <View style={screenStyles.meta}>
                  <Icon name="pin" size={18} />
                  <Text accessibilityLabel={`Distance: ${item.distance}`} style={screenStyles.metaText}>{item.distance}</Text>
                </View>
              ) : null}
              {item.pace ? (
                <View style={screenStyles.meta}>
                  <Icon name="timer" size={18} />
                  <Text accessibilityLabel={`Tempo: ${item.pace}`} style={screenStyles.metaText}>{item.pace}</Text>
                </View>
              ) : null}
            </View>
            <View style={screenStyles.meta}>
              <Icon name="crew" size={18} />
              <Text style={screenStyles.metaText}>{participantCounts[item.id] || 0} tilmeldte</Text>
            </View>
          </Pressable>
        )}
      />

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={modalStyles.overlay}>
          <View style={modalStyles.content}>
            <ScrollView keyboardShouldPersistTaps="handled">
              <Text style={styles.title}>Opret aktivitet</Text>

              <Text style={modalStyles.label}>
                Hvad skal aktiviteten hedde?
              </Text>
              <TextInput
                style={styles.searchInput}
                placeholder="Fx 5 km ved Søerne"
                value={title}
                onChangeText={setTitle}
              />

              <Text style={modalStyles.label}>Aktivitetstype</Text>
              <View style={modalStyles.typeRow}>
                {['Løb', 'Gåtur'].map((type) => (
                  <Pressable
                    key={type}
                    onPress={() => setActivityType(type)}
                    style={[
                      modalStyles.typeButton,
                      activityType === type && modalStyles.selectedType,
                    ]}
                  >
                    <Text
                      style={[
                        modalStyles.typeText,
                        activityType === type &&
                          modalStyles.selectedTypeText,
                      ]}
                    >
                      {type}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={modalStyles.label}>Område eller mødested</Text>
              <TextInput
                style={styles.searchInput}
                placeholder="Søg fx Nærum eller Søerne"
                value={location}
                onChangeText={setLocation}
                onSubmitEditing={searchAreaOnMap}
                returnKeyType="search"
              />

              <Button
                title={
                  searchingArea ? 'Søger...' : 'Find området på kortet'
                }
                onPress={searchAreaOnMap}
                disabled={searchingArea}
                color="#121B34"
              />

              <Text style={modalStyles.label}>
                Hold fingeren på kortet for at justere markøren
              </Text>

              <MapView
                style={modalStyles.map}
                region={mapRegion}
                onRegionChangeComplete={setMapRegion}
                onLongPress={(event) => {
                  setSelectedCoordinates(event.nativeEvent.coordinate);
                }}
              >
                {selectedCoordinates && (
                  <Marker
                    coordinate={selectedCoordinates}
                    title="Mødested"
                  />
                )}
              </MapView>

              {selectedCoordinates && (
                <Text style={styles.text}>Mødested valgt ✓</Text>
              )}

              <Text style={modalStyles.label}>Distance</Text>
              <TextInput
                style={styles.searchInput}
                placeholder="Fx 5"
                value={distance}
                onChangeText={setDistance}
                keyboardType="decimal-pad"
              />

              <Text style={modalStyles.label}>Tempo</Text>
              <TextInput
                style={styles.searchInput}
                placeholder="Fx 6:00 min/km"
                value={pace}
                onChangeText={setPace}
              />

              <Text style={modalStyles.label}>Tidspunkt</Text>
              <TextInput
                style={styles.searchInput}
                placeholder="Fx Lørdag kl. 10:00"
                value={time}
                onChangeText={setTime}
              />

              <Button
                title="Gem aktivitet"
                onPress={handleCreateActivity}
                color="#121B34"
              />

              <View style={modalStyles.cancelButton}>
                <Button
                  title="Annuller"
                  onPress={() => setModalVisible(false)}
                  color="#666666"
                />
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const modalStyles = {
  overlay: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 20,
  },
  content: {
    maxHeight: '90%',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
  },
  label: {
    marginTop: 10,
    marginBottom: 4,
    fontSize: 16,
  },
  typeRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 8,
  },
  typeButton: {
    flex: 1,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#121B34',
    borderRadius: 8,
  },
  selectedType: {
    backgroundColor: '#DAFC58',
  },
  typeText: {
    color: '#121B34',
  },
  selectedTypeText: {
    color: '#121B34',
  },
  map: {
    width: '100%',
    height: 220,
    marginTop: 8,
    marginBottom: 12,
  },
  cancelButton: {
    marginTop: 8,
  },
};

const screenStyles = {
  createButton: {
    minHeight: 52,
    backgroundColor: '#121B34',
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  createButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  title: { fontSize: 41, marginBottom: 16 },
  search: { backgroundColor: '#E4E8F1', borderRadius: 13, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 13, gap: 10, marginBottom: 12 },
  searchText: { flex: 1, minHeight: 46, paddingVertical: 9, color: '#121B34', fontSize: 16 },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  filter: { paddingVertical: 11, paddingHorizontal: 16 },
  activeFilter: { backgroundColor: '#DAFC58' },
  activityCard: { borderLeftWidth: 8, borderLeftColor: '#DAFC58', borderRadius: 13, padding: 14, gap: 5 },
  walkCard: { borderLeftColor: '#3759DD' },
  cardHeading: { flexDirection: 'row', gap: 12, justifyContent: 'space-between' },
  activityTitle: { flex: 1 },
  arrow: { fontSize: 24, color: '#121B34', lineHeight: 25 },
  metrics: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 18, rowGap: 5 },
  meta: { flexDirection: 'row', gap: 7, alignItems: 'center' },
  metaText: { color: '#121B34', fontSize: 15, flexShrink: 1 },
  pressedButton: {
    opacity: 0.78,
  },
};