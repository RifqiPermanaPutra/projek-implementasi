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
  onSnapshot
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/error-handler';
import { Notification } from '../types';

export const notificationService = {
  async getNotifications(userId: string) {
    try {
      const path = `users/${userId}/notifications`;
      const q = query(collection(db, path), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Notification));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'notifications');
      return [];
    }
  },

  async sendNotification(notification: Omit<Notification, 'id' | 'createdAt' | 'isRead'>) {
    try {
      const path = `users/${notification.userId}/notifications`;
      await addDoc(collection(db, path), {
        ...notification,
        isRead: false,
        createdAt: new Date().toISOString(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'notifications');
    }
  },

  subscribe(userId: string, callback: (notifications: Notification[]) => void) {
    const path = `users/${userId}/notifications`;
    const q = query(collection(db, path), orderBy('createdAt', 'desc'));
    
    return onSnapshot(q, (snapshot) => {
      const notifications = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Notification));
      callback(notifications);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    });
  }
};
