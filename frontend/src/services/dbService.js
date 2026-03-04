import { db } from '../firebase';
import { collection, addDoc, getDocs, query, orderBy } from 'firebase/firestore';

export const saveInterviewSession = async (userId, sessionData) => {
    try {
        const docRef = await addDoc(collection(db, 'users', userId, 'sessions'), {
            ...sessionData,
            timestamp: new Date().toISOString()
        });
        return docRef.id;
    } catch (error) {
        console.error("Error saving session: ", error);
        throw error;
    }
};

export const getUserSessions = async (userId) => {
    try {
        const q = query(
            collection(db, 'users', userId, 'sessions'),
            orderBy('timestamp', 'desc')
        );
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error("Error fetching sessions: ", error);
        return [];
    }
};
