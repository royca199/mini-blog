// src/pages/Favorites.jsx
import React from 'react';
import { useFavorites } from '../context/FavoritesContext';
import PostCard from '../components/PostCard';

const Favorites = () => {
  const { favorites } = useFavorites();

  if (favorites.length === 0) {
    return <p className="text-center mt-6 text-gray-500">Henüz favori postunuz yok.</p>;
  }

  return (
    <div className="max-w-3xl mx-auto mt-6 px-4">
      <h1 className="text-2xl font-bold mb-4">Favori Postlar</h1>
      {favorites.map((post) => (
        <PostCard key={post.postId} post={post} authorName={post.userEmail || 'Bilinmiyor'} />
      ))}
    </div>
  );
};

export default Favorites;
