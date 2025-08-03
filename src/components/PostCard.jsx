// src/components/PostCard.jsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useFavorites } from '../context/FavoritesContext';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';

const PostCard = ({ post, onDelete }) => {
  const { toggleFavorite, isFavorite } = useFavorites();
  const { currentUser } = useAuth();
  const favorited = isFavorite(post.id);

  const [authorName, setAuthorName] = useState("Bilinmeyen Yazar");
  const isOwner = currentUser?.uid === post.userId;

  useEffect(() => {
    const fetchAuthorName = async () => {
      if (post.userId) {
        try {
          const userDoc = await getDoc(doc(db, "users", post.userId));
          if (userDoc.exists()) {
            setAuthorName(userDoc.data().name || "Bilinmeyen Yazar");
          }
        } catch (error) {
          console.error("Yazar bilgisi alınamadı:", error);
        }
      }
    };
    fetchAuthorName();
  }, [post.userId]);

  return (
    <div className="flex flex-col md:flex-row border rounded shadow-md mb-6 bg-white overflow-hidden transition-transform hover:scale-[1.01] hover:shadow-xl dark:bg-gray-800 dark:text-white">
      {/* Görsel varsa göster */}
      {post.imageUrl && (
        <img
          src={post.imageUrl}
          alt="Post görseli"
          className="w-full md:w-64 h-64 object-cover md:rounded-l md:rounded-tr-none"
        />
      )}

      {/* Sağdaki içerik */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <Link to={`/posts/${post.id}`}>
          <h2 className="text-xl font-semibold mb-2">{post.title}</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
            Yazar: {authorName}
          </p>
          <p className="text-gray-700 dark:text-gray-300 line-clamp-3">{post.body}</p>
        </Link>

        <div className="mt-4 flex gap-3 items-center">
          <motion.button
            onClick={() => toggleFavorite(post)}
            whileTap={{ scale: 1.3 }}
            whileHover={{ rotate: 180 }}
            animate={{ color: favorited ? '#facc15' : '#6b7280' }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            className="text-2xl"
          >
            {favorited ? '⭐' : '☆'}
          </motion.button>

          {isOwner && (
            <button
              onClick={() => onDelete(post.id)}
              className="text-sm font-medium px-3 py-1 rounded text-red-600 hover:underline"
            >
              🗑️
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default React.memo(PostCard);
