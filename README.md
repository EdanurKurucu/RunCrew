# RunCrew
RunCrew er en mobilapp, der gør det lettere at finde og arrangere lokale løbe- og gåture. Brugerne kan se aktivitetens område, distance, tempo og tidspunkt, før de beslutter, om de vil deltage.

# Funktioner
- Se kommende løbe- og gåaktiviteter fra Firebase Realtime Database.
- Søge i aktiviteter efter titel, type, område, distance, tempo og tidspunkt.
- Oprette en aktivitet og vælge mødested på kortet.
- Se aktivitetens mødested på et kort og åbne rutevejledning.
- Tilmeldes og afmeldes aktiviteter.
- Se deltagerantal og egne tilmeldinger.


# Teknologier
- React Native og Expo
- React Navigation
- Firebase Realtime Database
- react-native-maps til kort og markører
- expo-location til at finde områder på kortet
- AsyncStorage til at gemme et anonymt ID for appinstallationen

# Start projektet
Installer projektets pakker:
npm install

Start derefter Expo:
npx expo start


# Begrænsninger i MVP'en
- Brugeren logger ikke ind med en personlig konto. Tilmeldinger knyttes til et anonymt ID på den enkelte installation.
- Aktiviteter, der mangler koordinater i Firebase, kan ikke vise et præcist mødested på kortet. Nye aktiviteter gemmer koordinater, når arrangøren vælger et mødested.
- Appen er en MVP og er ikke klar til kommerciel lancering uden videre arbejde med blandt andet konti, sikkerhed og drift.

# Demovideo
https://www.youtube.com/shorts/75vvDAaS2OA
