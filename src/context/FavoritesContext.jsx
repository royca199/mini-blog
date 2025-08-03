// src/context/FavoritesContext.jsx
import React, { createContext, useContext, useEffect, useState } from 'react';
import { db } from '../firebase';
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  where,
  serverTimestamp
} from 'firebase/firestore';
import { useAuth } from './AuthContext';

export const FavoritesContext = createContext();

export const FavoritesProvider = ({ children }) => {
  const { currentUser } = useAuth();
  const [favorites, setFavorites] = useState([]);

  // Kullanıcı giriş yaptığında Firestore'dan favorileri dinle
  useEffect(() => {
    if (!currentUser) {
      setFavorites([]);
      return;
    }

    const q = query(
      collection(db, 'favorites'),
      where('userId', '==', currentUser.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const favs = snapshot.docs.map((doc) => ({
        docId: doc.id,
        postId: doc.data().postId,
        ...doc.data()
      }));
      setFavorites(favs);
    });

    return () => unsubscribe();
  }, [currentUser]);

  const isFavorite = (postId) => {
    return favorites.some((fav) => fav.postId === postId);
  };

  const toggleFavorite = async (post) => {
    if (!currentUser) {
      alert('Favorilere eklemek için giriş yapmalısınız.');
      return;
    }

    const existing = favorites.find((fav) => fav.postId === post.id);

    try {
      if (existing) {
        await deleteDoc(doc(db, 'favorites', existing.docId));
      } else {
        await addDoc(collection(db, 'favorites'), {
          postId: post.id,
          title: post.title,
          body: post.body,
          userId: currentUser.uid,
          createdAt: serverTimestamp()
        });
      }
    } catch (err) {
      console.error('Favori işlemi başarısız:', err);
    }
  };

  return (
    <FavoritesContext.Provider value={{ favorites, toggleFavorite, isFavorite }}>
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => useContext(FavoritesContext);
