import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F7F2',
    paddingHorizontal: 20,
    paddingTop: 22,
  },

  title: {
    fontSize: 30,
    fontWeight: '800',
    color: '#1B4332',
    letterSpacing: -0.5,
    marginBottom: 12,
  },

  subtitle: {
    fontSize: 16,
    lineHeight: 24,
    color: '#5F6F64',
    marginBottom: 22,
  },

  card: {
    backgroundColor: '#FFFFFF',
    padding: 19,
    marginBottom: 14,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E5ECE5',
    shadowColor: '#183B2B',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 2,
  },

  cardTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: '#1B4332',
    lineHeight: 25,
    marginBottom: 8,
  },

  text: {
    fontSize: 15,
    lineHeight: 21,
    color: '#46544A',
    marginBottom: 6,
  },

  searchInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D8E3D9',
    borderRadius: 14,
    paddingHorizontal: 15,
    paddingVertical: 13,
    fontSize: 16,
    marginBottom: 14,
    color: '#1B4332',
  },

  helperText: {
    fontSize: 13,
    lineHeight: 19,
    color: '#68786C',
    marginBottom: 10,
  },

  accentPill: {
    alignSelf: 'flex-start',
    backgroundColor: '#E7F0E6',
    borderRadius: 20,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },

  accentPillText: {
    color: '#1B4332',
    fontSize: 13,
    fontWeight: '700',
  },
});

export default styles;
