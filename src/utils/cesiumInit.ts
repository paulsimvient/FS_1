// Cesium initialization utility
export const initializeCesium = () => {
  if (typeof window !== 'undefined') {
    // Set CESIUM_BASE_URL for asset loading
    if (!(window as any).CESIUM_BASE_URL) {
      (window as any).CESIUM_BASE_URL = '/Cesium/';
    }
    
    // Set default access token if needed (for Cesium ion)
    if (!(window as any).CESIUM_ACCESS_TOKEN) {
      (window as any).CESIUM_ACCESS_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiJlYWE1OWUxNy1mMWZiLTQzYjYtYTQ0OS1kMWFjYmFkNjc5YzciLCJpZCI6NTc3MzMsImlhdCI6MTYyMjg0NjQ5NH0.XcKpgANiY19MC4bdFUXMVEBToBmqS8kuYpUlxJHYZxY';
    }
  }
};

export default initializeCesium; 