import { Platform } from 'react-native';

export const API_URL = Platform.select({
  web: 'http://localhost:3005/api',
  android: 'http://10.0.2.2:3005/api',
  ios: 'http://localhost:3005/api',
  default: 'http://localhost:3005/api',
});

console.log('Using FeedFlow API URL:', API_URL);
export default API_URL;
