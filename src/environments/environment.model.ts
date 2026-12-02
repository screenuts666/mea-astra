export interface FirebaseClientConfig {
  readonly apiKey: string;
  readonly authDomain: string;
  readonly projectId: string;
  readonly storageBucket: string;
  readonly messagingSenderId: string;
  readonly appId: string;
}

export interface AppEnvironment {
  readonly production: boolean;
  readonly envName: 'DEV' | 'PROD';
  readonly appVersion: string;
  readonly milestone: string;
  readonly region: 'europe-west8';
  readonly siteUrl: string;
  readonly firestoreDatabaseId: '(default)' | 'mea-astra-dev';
  readonly storagePrefix: 'dev' | 'prod';
  readonly firebase: FirebaseClientConfig;
}
