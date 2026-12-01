import React, { useState } from 'react';
import { ImageBackground, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from '../components/Icon';
import styles from '../styles';

const photos = [
  { image: require('../assets/crew-motion.png'), label: 'Løbehold ved Søerne' },
];

export default function HomeScreen({ navigation }) {
  const [photoIndex, setPhotoIndex] = useState(0);
  const { height, width } = useWindowDimensions();
  const heroHeight = Math.max(290, Math.min(height * 0.53, width * 1.3, 490));

  return (
    <SafeAreaView style={home.screen} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={home.content}>
        <View style={home.header}>
          <View style={home.brandRow} accessible accessibilityLabel="RunCrew">
            <View style={home.monogram}>
              <Text style={home.monogramText}>RC</Text>
            </View>
            <Text style={home.brand}>RUN<Text style={home.brandCrew}>CREW</Text></Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Min profil"
            onPress={() => navigation.navigate('Profile')}
            style={({ pressed }) => [home.profile, pressed && styles.pressed]}
          >
            <Icon name="user" size={27} />
          </Pressable>
        </View>
        <ImageBackground source={photos[photoIndex].image} style={[home.hero, { minHeight: heroHeight }]}>
          <View style={home.scrim} />
          <Text style={home.title}>{'Find din\nnæste tur'}</Text>
          <View style={home.photoControls}>
            {photos.map((photo, index) => (
              <Pressable
                key={photo.label}
                accessibilityRole="button"
                accessibilityLabel={photo.label}
                accessibilityState={{ selected: photoIndex === index }}
                onPress={() => setPhotoIndex(index)}
                style={home.photoButton}
              >
                <View style={[home.photoDot, photoIndex === index && home.photoDotActive]} />
              </Pressable>
            ))}
          </View>
        </ImageBackground>
        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.navigate('Runs')}
          style={({ pressed }) => [styles.primaryButton, home.primary, pressed && styles.pressed]}
        >
          <Text style={home.buttonText}>Find en tur  →</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.navigate('MyActivities')}
          style={({ pressed }) => [home.secondary, pressed && styles.pressed]}
        >
          <Text style={home.buttonText}>Mine aktiviteter</Text>
          <Text style={home.buttonText} accessible={false}>›</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const home = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F4F6FA' },
  content: { paddingBottom: 16 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 19, paddingRight: 12, paddingVertical: 8 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10, flexShrink: 1 },
  monogram: { backgroundColor: '#FFFFFF', width: 43, height: 43, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  monogramText: { color: '#121B34', fontSize: 22, fontWeight: '900', fontStyle: 'italic', letterSpacing: -1.7 },
  brand: { fontSize: 28, color: '#121B34', fontWeight: '900', letterSpacing: -1.3, flexShrink: 1 },
  brandCrew: { fontWeight: '700' },
  photoControls: { position: 'absolute', right: 12, top: 12, flexDirection: 'row', backgroundColor: '#121B34', borderRadius: 24 },
  photoButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  photoDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: '#F4F6FA' },
  photoDotActive: { backgroundColor: '#DAFC58' },
  profile: { minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  hero: { justifyContent: 'flex-end', backgroundColor: '#121B34' },
  scrim: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(9, 17, 36, 0.23)' },
  title: { color: '#FFFFFF', fontSize: 53, fontWeight: '900', letterSpacing: -2.7, paddingHorizontal: 21, paddingTop: 32, paddingBottom: 43, textShadowColor: '#121B34', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 8 },
  primary: { marginHorizontal: 14, marginTop: -28, minHeight: 56 },
  secondary: { marginHorizontal: 15, marginTop: 12, minHeight: 53, borderRadius: 12, borderWidth: 1, borderColor: '#121B34', paddingHorizontal: 16, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  buttonText: { fontSize: 20, fontWeight: '900', color: '#121B34' },
});