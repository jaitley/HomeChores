import { useState, useEffect, useCallback } from 'react';
import { db } from '../../firebase';
import {
  collection, query, orderBy, onSnapshot,
  addDoc, deleteDoc, doc, getDoc, writeBatch
} from 'firebase/firestore';
import { DEFAULT_SUGGESTIONS, calculateEarnings } from '../../shared/constants/choreSuggestions';

export const useChoreSuggestions = ({ user, userRole }) => {
  const [suggestions, setSuggestions] = useState([]);

  const loadSuggestions = useCallback(() => {
    if (!user || userRole !== 'parent') return () => {};
    const q = query(collection(db, 'choreSuggestions'), orderBy('sortOrder', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items = snapshot.docs
        .filter(d => d.id !== '__seeded__')
        .map(d => ({ id: d.id, ...d.data() }));
      setSuggestions(items);
    }, (error) => console.error('Error loading suggestions', error));
    return unsubscribe;
  }, [user, userRole]);

  useEffect(() => {
    return loadSuggestions();
  }, [loadSuggestions]);

  useEffect(() => {
    const seedIfNeeded = async () => {
      if (!user || userRole !== 'parent') return;
      try {
        const sentinel = await getDoc(doc(db, 'choreSuggestions', '__seeded__'));
        if (!sentinel.exists()) {
          const batch = writeBatch(db);
          const sortStart = 0;
          DEFAULT_SUGGESTIONS.forEach((def, i) => {
            const ref = doc(collection(db, 'choreSuggestions'));
            batch.set(ref, {
              title: def.title,
              description: '',
              durationMin: def.durationMin,
              earnings: calculateEarnings(def.durationMin),
              category: def.category,
              isDefault: true,
              createdBy: '',
              createdAt: new Date(),
              sortOrder: sortStart + i
            });
          });
          batch.set(doc(db, 'choreSuggestions', '__seeded__'), { initialized: true });
          await batch.commit();
        }
      } catch (error) {
        console.error('Error seeding suggestions', error);
      }
    };
    seedIfNeeded();
  }, [user, userRole]);

  const addSuggestion = async (data) => {
    if (!user || userRole !== 'parent') return;
    const { durationMin, title, description = '', category = 'custom' } = data;
    const earnings = calculateEarnings(durationMin);
    await addDoc(collection(db, 'choreSuggestions'), {
      title,
      description,
      durationMin: parseFloat(durationMin) || null,
      earnings,
      category,
      isDefault: false,
      createdBy: user.uid,
      createdAt: new Date(),
      sortOrder: 100 + Date.now() / 1000
    });
  };

  const deleteSuggestion = async (id, isDefault) => {
    if (!user || userRole !== 'parent' || isDefault) return;
    await deleteDoc(doc(db, 'choreSuggestions', id));
  };

  return { suggestions, addSuggestion, deleteSuggestion };
};
