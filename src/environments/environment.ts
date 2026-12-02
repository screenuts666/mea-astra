import type { AppEnvironment } from './environment.model';

export const environment: AppEnvironment = {
  production: false,
  envName: 'DEV',
  appVersion: '0.4.0',
  milestone: 'M4',
  region: 'europe-west8',
  siteUrl: 'https://mea-astra-dev.web.app',
  firestoreDatabaseId: 'mea-astra-dev',
  storagePrefix: 'dev',
  firebase: {
    apiKey: 'AIzaSyDEBwr9W-GHXdFEPw6ZWEzRM9f-o9rffKM',
    authDomain: 'mea-astra.firebaseapp.com',
    projectId: 'mea-astra',
    storageBucket: 'mea-astra.firebasestorage.app',
    messagingSenderId: '823455374579',
    appId: '1:823455374579:web:912c39b845df3ee1422b86',
  },
};
