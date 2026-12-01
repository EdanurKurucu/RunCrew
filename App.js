import React from 'react';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from './components/Icon';
import HomeScreen from './screens/HomeScreen';
import RunsScreen from './screens/RunsScreen';
import MyActivitiesScreen from './screens/myActivitiesScreen';
import RunDetailsScreen from './screens/RunDetailsScreen';
import ProfileScreen from './screens/profileScreen';

const Stack = createNativeStackNavigator();
const Tabs = createBottomTabNavigator();
const tabIcons = { Home: 'home', Runs: 'calendar', MyActivities: 'crew' };

function MainTabs() {
  return (
    <Tabs.Navigator screenOptions={({ route }) => ({
      headerShown: false,
      tabBarHideOnKeyboard: true,
      tabBarActiveTintColor: '#121B34',
      tabBarInactiveTintColor: '#35425E',
      tabBarStyle: { backgroundColor: '#F8F9FC', borderTopColor: '#DEE4F0' },
      tabBarLabelStyle: { fontWeight: '700' },
      tabBarIcon: ({ focused }) => (
        <View style={{
          paddingHorizontal: 6,
          borderRadius: 8,
          backgroundColor: focused ? '#DAFC58' : 'transparent',
        }}>
          <Icon name={tabIcons[route.name]} size={23} />
        </View>
      ),
    })}>
      <Tabs.Screen name="Home" component={HomeScreen} options={{ title: 'Hjem' }} />
      <Tabs.Screen name="Runs" component={RunsScreen} options={{ title: 'Aktiviteter' }} />
      <Tabs.Screen name="MyActivities" component={MyActivitiesScreen} options={{ title: 'Crew' }} />
    </Tabs.Navigator>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="dark" />
      <Stack.Navigator screenOptions={{
        headerStyle: { backgroundColor: '#F4F6FA' },
        headerTintColor: '#121B34',
        headerTitleStyle: { fontWeight: '800' },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: '#F4F6FA' },
      }}>
        <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
        <Stack.Screen name="RunDetails" component={RunDetailsScreen} options={{ title: 'Aktivitet' }} />
        <Stack.Screen name="Profile" component={ProfileScreen} options={{ title: 'Min profil' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
