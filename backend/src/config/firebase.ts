import admin from 'firebase-admin';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Firebase Admin SDK initialization module
 * Initializes Firebase with service account credentials from environment variables
 * and configures Firebase Storage bucket reference
 */

let firebaseInitialized = false;
let storageBucket: admin.storage.Storage | null = null;

/**
 * Initialize Firebase Admin SDK
 * @throws Error if initialization fails or required environment variables are missing
 */
const initializeFirebase = (): void => {
  try {
    // Validate required environment variables
    const projectId = process.env.FIREBASE_PROJECT_ID;
    const privateKey = process.env.FIREBASE_PRIVATE_KEY;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const storageBucketName = process.env.FIREBASE_STORAGE_BUCKET;

    if (!projectId || !privateKey || !clientEmail || !storageBucketName) {
      throw new Error(
        'Missing required Firebase environment variables. ' +
        'Please ensure FIREBASE_PROJECT_ID, FIREBASE_PRIVATE_KEY, ' +
        'FIREBASE_CLIENT_EMAIL, and FIREBASE_STORAGE_BUCKET are set.'
      );
    }

    // Initialize Firebase Admin SDK with service account credentials
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId,
        privateKey: privateKey.replace(/\\n/g, '\n'), // Handle escaped newlines
        clientEmail,
      }),
      storageBucket: storageBucketName,
    });

    // Get Storage bucket reference
    storageBucket = admin.storage();
    firebaseInitialized = true;

    console.log('Firebase Admin SDK initialized successfully');
    console.log(`Storage bucket: ${storageBucketName}`);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Failed to initialize Firebase Admin SDK:', errorMessage);
    
    // Prevent server startup on Firebase initialization failure
    throw new Error(`Firebase initialization failed: ${errorMessage}`);
  }
};

/**
 * Get Firebase Storage bucket instance
 * @returns Firebase Storage instance
 * @throws Error if Firebase is not initialized
 */
const getStorage = (): admin.storage.Storage => {
  if (!firebaseInitialized || !storageBucket) {
    throw new Error('Firebase is not initialized. Call initializeFirebase() first.');
  }
  return storageBucket;
};

/**
 * Check if Firebase is initialized
 * @returns true if Firebase is initialized, false otherwise
 */
const isInitialized = (): boolean => {
  return firebaseInitialized;
};

export default {
  initializeFirebase,
  getStorage,
  isInitialized,
};
