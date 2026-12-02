import type { AppEnvironment } from './environment.model';

export const environment: AppEnvironment = {
  production: true,
  envName: 'PROD',
  appVersion: '0.4.3',
  milestone: 'M4',
  region: 'europe-west8',
  siteUrl: 'https://www.mea-astra.com',
  firestoreDatabaseId: '(default)',
  storagePrefix: 'prod',
  firebase: {
    apiKey: 'AIzaSyDEBwr9W-GHXdFEPw6ZWEzRM9f-o9rffKM',
    authDomain: 'mea-astra.firebaseapp.com',
    projectId: 'mea-astra',
    storageBucket: 'mea-astra.firebasestorage.app',
    messagingSenderId: '823455374579',
    appId: '1:823455374579:web:912c39b845df3ee1422b86',
  },
};
