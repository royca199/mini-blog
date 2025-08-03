// src/components/CommentSection.jsx
import React, { useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';

const CommentSection = ({ postId }) => {
  const [comments, setComments] = useState([]);
  const [input, setInput] = useState('');
  const { currentUser } = useAuth();

  useEffect(() => {
    const q = query(
      collection(db, 'posts', postId, 'comments'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetched = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data()
      }));
      setComments(fetched);
    });

    return () => unsubscribe();
  }, [postId]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!currentUser) return alert('Yorum yapmak için giriş yapmalısınız.');
    if (!input.trim()) return;

    await addDoc(collection(db, 'posts', postId, 'comments'), {
      userId: currentUser.uid,
      email: currentUser.email,
      content: input.trim(),
      createdAt: serverTimestamp()
    });

    setInput('');
  };

  return (
    <div className="mt-6">
      <h3 className="text-lg font-semibold mb-2">Yorumlar</h3>

      <form onSubmit={handleAddComment} className="flex gap-2 mb-4">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Yorumunuzu yazın..."
          className="flex-1 p-2 border rounded"
        />
        <button type="submit" className="bg-blue-600 text-white px-4 rounded">
          Ekle
        </button>
      </form>

      <ul className="space-y-3">
        {comments.map((c) => (
          <li key={c.id} className="bg-gray-100 p-2 rounded shadow-sm dark:bg-gray-700">
            <p className="text-sm font-medium">{c.email}</p>
            <p className="text-gray-800 dark:text-gray-100">{c.content}</p>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default CommentSection;
