import React, { useEffect, useState } from 'react';
import { View, Text, Button, FlatList, TextInput, Modal, ScrollView, Pressable, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MapView, { Marker } from 'react-native-maps';
import { onValue, push, ref } from 'firebase/database';

import { db } from '../database/firebase';
import styles from '../styles';
import Icon from '../components/Icon';
import { SafeAreaView } from 'react-native-safe-area-context';

// React Native leverer skærmelementer; Firebase håndterer aktivitetsdata; MapView viser kortet.
// Standardkortet starter midt i Danmark med koordinater fra undervisningseksemplet.
const defaultRegion = { latitude: 56.26392, longitude: 9.501785, latitudeDelta: 0.0922, longitudeDelta: 0.0421 };

export default function RunsScreen({ navigation }) {
  // useState gemmer værdier, som skærmen skal huske og vise.
  const [search, setSearch] = useState(''); // Teksten i søgefeltet på aktivitetslisten.
  const [typeFilter, setTypeFilter] = useState(null); // Valgt type: løb, gåtur eller alle.
  const [runs, setRuns] = useState([]); // Aktiviteter hentet fra Firebase.
  const [participantCounts, setParticipantCounts] = useState({}); // Antal deltagere pr. aktivitet.

  const [modalVisible, setModalVisible] = useState(false); // Om opret-vinduet er åbent.
  const [activityType, setActivityType] = useState('Løb'); // Type for den nye aktivitet.
  const [title, setTitle] = useState(''); // Aktivitetens navn.
  const [location, setLocation] = useState(''); // Områdenavnet, som vises som tekst.
  const [distance, setDistance] = useState(''); // Aktivitetens distance.
  const [pace, setPace] = useState(''); // Aktivitetens tempo.
  const [time, setTime] = useState(''); // Aktivitetens tidspunkt.
  const [selectedCoordinates, setSelectedCoordinates] = useState(null); // Mødestedets koordinater; null indtil valgt.
  const [mapRegion, setMapRegion] = useState(defaultRegion); // Kortets centrum og zoomniveau.

  // useEffect starter Firebase-lytterne, når skærmen åbnes.
  useEffect(() => {
    // Lytter på Firebase og opdaterer listerne, når data ændres.
    const unsubscribeActivities = onValue(ref(db, 'Activities'), (snapshot) => {
      // snapshot.val() henter data; {} betyder en tom liste, hvis databasen er tom.
      const data = snapshot.val() || {};
      // Hver Firebase-post får id med, så appen kan åbne den rigtige aktivitet.
      const activityList = Object.entries(data).map(([id, activity]) => ({ ...activity, id }));
      setRuns(activityList);
    }, (error) => console.log('Fejl ved hentning af aktiviteter:', error));

    const unsubscribeParticipants = onValue(ref(db, 'Participants'), (snapshot) => {
      const data = snapshot.val() || {};
      // Bygger en liste over antal deltagere for hver aktivitets id.
      const counts = {};
      Object.entries(data).forEach(([id, participants]) => { counts[id] = Object.keys(participants || {}).length; });
      setParticipantCounts(counts);
    }, (error) => console.log('Fejl ved hentning af deltagere:', error));

    // Stopper lytterne, når skærmen lukkes.
    return () => { unsubscribeActivities(); unsubscribeParticipants(); };
  }, []);

  // Denne funktion validerer formularen og gemmer aktiviteten i Firebase.
  const handleCreateActivity = async () => {
    // Tjekker, at formularen og mødestedet er udfyldt, før vi gemmer.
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

    // Samler formularens felter og kortets koordinater i ét aktivitetsobjekt.
    const newActivity = {
      title: title.trim(),
      type: activityType,
      location: location.trim(),
      distance: `${distance.trim()} km`,
      pace: pace.trim(),
      time: time.trim(),
      // Koordinaterne gemmes sammen med aktiviteten i Firebase.
      latitude: selectedCoordinates.latitude,
      longitude: selectedCoordinates.longitude,
    };

    try {
      // Arrangørnavnet hentes fra telefonens lokale lager.
      const organizerName = await AsyncStorage.getItem('runcrewDisplayName');
      if (!organizerName) {
        // Hvis navn mangler, føres brugeren til profilsiden først.
        setModalVisible(false);
        navigation.navigate('Profile');
        return;
      }

      // push gemmer aktiviteten under en ny unik nøgle i Firebase.
      await push(ref(db, 'Activities'), { ...newActivity, organizerName });

      // Tømmer formularen og lukker vinduet efter en vellykket gemning.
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

  // Gør søgeteksten ensartet, så store bogstaver og mellemrum ikke forstyrrer.
  const searchText = search.toLocaleLowerCase('da-DK').trim();

  // Viser kun aktiviteter, der passer til valgt type og søgetekst.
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

  // SafeAreaView holder indholdet inden for telefonens synlige område.
  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <Text style={[styles.title, screenStyles.title]}>Find en tur</Text>

      {/* Søgefeltet opdaterer search, som filtrerer aktivitetslisten nedenfor. */}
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

      {/* Knapperne vælger alle aktiviteter, løb eller gåture. */}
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

      {/* Åbner formularen til at oprette en ny tur. */}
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

      {/* FlatList viser de aktiviteter, der passer til søgningen og filteret. */}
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

      {/* Modal er formularvinduet til at oprette en aktivitet. */}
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

              {/* Brugeren skriver et navn, der beskriver mødestedet. */}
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
                placeholder="Fx Nærum eller Søerne"
                value={location}
                onChangeText={setLocation}
              />

              <Text style={modalStyles.label}>
                Flyt kortet til stedet, og hold fingeren dér for at sætte markøren.
              </Text>

              {/* MapView viser kortet. langt tryk vælger mødestedets koordinater. */}
              {/* onRegionChangeComplete gemmer kortets nye centrum efter flytning. */}
              <MapView
                style={modalStyles.map}
                region={mapRegion}
                onRegionChangeComplete={setMapRegion}
                onLongPress={(event) => {
                  // Koordinaterne fra trykket bliver mødestedets markør.
                  setSelectedCoordinates(event.nativeEvent.coordinate);
                }}
              >
                {/* Vis markøren, når brugeren har valgt koordinater. */}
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

              {/* De næste felter beskriver turens distance, tempo og tidspunkt. */}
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
