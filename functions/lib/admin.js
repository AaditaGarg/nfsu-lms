/** Shared Firebase Admin singletons. */
const { initializeApp, getApps } = require("firebase-admin/app");
const { getFirestore, FieldValue, Timestamp } = require("firebase-admin/firestore");
const { getAuth } = require("firebase-admin/auth");

if (!getApps().length) initializeApp();

const db = getFirestore();
const adminAuth = getAuth();

module.exports = { db, adminAuth, FieldValue, Timestamp };
