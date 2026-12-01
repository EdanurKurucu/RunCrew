import React from 'react';
import { Image } from 'react-native';

const icons = {
  home: require('../assets/icons/home.png'),
  calendar: require('../assets/icons/calendar.png'),
  crew: require('../assets/icons/crew.png'),
  user: require('../assets/icons/user.png'),
  search: require('../assets/icons/search.png'),
  pin: require('../assets/icons/pin.png'),
  timer: require('../assets/icons/timer.png'),
};

export default function Icon({ name, size = 22 }) {
  return (
    <Image
      source={icons[name]}
      style={{ width: size, height: size }}
      accessible={false}
    />
  );
}