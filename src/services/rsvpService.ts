/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  where, 
  orderBy,
  deleteDoc,
  doc
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/error-handler';
import { RSVP } from '../types';

export const rsvpService = {
  async rsvpToEvent(rsvpData: Omit<RSVP, 'id' | 'createdAt'>) {
    try {
      const path = `events/${rsvpData.eventId}/rsvps`;
      const docRef = await addDoc(collection(db, path), {
        ...rsvpData,
        createdAt: new Date().toISOString(),
      });
      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'rsvps');
    }
  },

  async getRSVPsForEvent(eventId: string) {
    try {
      const path = `events/${eventId}/rsvps`;
      const q = query(collection(db, path), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as RSVP));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'rsvps');
      return [];
    }
  },

  async checkUserRSVP(eventId: string, userId: string) {
    try {
      const path = `events/${eventId}/rsvps`;
      const q = query(collection(db, path), where('userId', '==', userId));
      const snapshot = await getDocs(q);
      return !snapshot.empty;
    } catch (error) {
      console.error("Error checking RSVP:", error);
      return false;
    }
  }
};
