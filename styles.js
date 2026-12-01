import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F6FA',
    paddingHorizontal: 20,
    paddingTop: 22,
  },

  pressed: { opacity: 0.75 },

  primaryButton: {
    backgroundColor: '#DAFC58',
    borderRadius: 14,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
  },

  primaryButtonText: { color: '#121B34', fontSize: 17, fontWeight: '800' },

  title: {
    fontSize: 36,
    fontWeight: '900',
    color: '#121B34',
    letterSpacing: -1.4,
    marginBottom: 12,
  },

  subtitle: {
    fontSize: 16,
    lineHeight: 24,
    color: '#4F5C75',
    marginBottom: 22,
  },

  card: {
    backgroundColor: '#FFFFFF',
    padding: 19,
    marginBottom: 14,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#DEE4F0',
    shadowColor: '#121B34',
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
    color: '#121B34',
    lineHeight: 25,
    marginBottom: 8,
  },

  text: {
    fontSize: 15,
    lineHeight: 21,
    color: '#35425E',
    marginBottom: 6,
  },

  searchInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D7DFEB',
    borderRadius: 14,
    paddingHorizontal: 15,
    paddingVertical: 13,
    fontSize: 16,
    marginBottom: 14,
    color: '#121B34',
  },

  helperText: {
    fontSize: 13,
    lineHeight: 19,
    color: '#53617A',
    marginBottom: 10,
  },

  accentPill: {
    alignSelf: 'flex-start',
    backgroundColor: '#E6ECFA',
    borderRadius: 20,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },

  accentPillText: {
    color: '#121B34',
    fontSize: 13,
    fontWeight: '700',
  },
});

export default styles;
