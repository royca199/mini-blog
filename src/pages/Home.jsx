// Tüm istenen özellikleri barındıran Home.jsx dosyası (Firestore + Arama + Sayfalama + Silme + Yeni Post Butonu)

import React, { useEffect, useState } from 'react';
import { db } from '../firebase';
import { collection, getDocs, deleteDoc, doc, query, orderBy } from 'firebase/firestore';
import PostCard from '../components/PostCard';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import { useAuth } from '../context/AuthContext';
import FloatingButton from '../components/FloatingButton';

const Home = () => {
  const { currentUser } = useAuth();
  const [posts, setPosts] = useState([]);
  const [filteredPosts, setFilteredPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [postToDelete, setPostToDelete] = useState(null);

  const postsPerPage = 6;
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'));
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        setPosts(data);
        setFilteredPosts(data);
      } catch (err) {
        console.error('Veriler alınamadı:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchPosts();
  }, []);

  const handleDelete = (id) => {
    setPostToDelete(id);
  };

  const confirmDelete = async () => {
    if (!postToDelete) return;
    try {
      await deleteDoc(doc(db, 'posts', postToDelete));
      setPosts((prev) => prev.filter((post) => post.id !== postToDelete));
      setFilteredPosts((prev) => prev.filter((post) => post.id !== postToDelete));
    } catch (err) {
      console.error('Silme hatası:', err);
    } finally {
      setPostToDelete(null);
    }
  };

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    if (value.trim() === '') {
      setFilteredPosts(posts);
    } else {
      const filtered = posts.filter(
        (post) =>
          post.title.toLowerCase().includes(value.toLowerCase()) ||
          post.body.toLowerCase().includes(value.toLowerCase())
      );
      setFilteredPosts(filtered);
      setCurrentPage(1);
    }
  };

  const indexOfLast = currentPage * postsPerPage;
  const indexOfFirst = indexOfLast - postsPerPage;
  const currentPosts = filteredPosts.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredPosts.length / postsPerPage);

  return (
    <div className="max-w-screen-md mx-auto p-4">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Blog Yazıları</h1>
        <input
          type="text"
          value={searchTerm}
          onChange={handleSearch}
          placeholder="Ara..."
          className="border rounded px-3 py-1 text-sm"
        />
      </div>

      {loading ? (
        <p>Yükleniyor...</p>
      ) : currentPosts.length === 0 ? (
        <p>Gönderi bulunamadı.</p>
      ) : (
        currentPosts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            authorName={post.authorEmail}
            onDelete={
              currentUser && post.userId === currentUser.uid ? handleDelete : undefined
            }
          />
        ))
      )}

      {/* Sayfalama */}
      <div className="flex justify-between items-center mt-6">
        <button
          onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
          disabled={currentPage === 1}
          className="px-3 py-1 rounded bg-gray-200"
        >
          Geri
        </button>
        <span>
          {currentPage} / {totalPages}
        </span>
        <button
          onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
          disabled={currentPage === totalPages}
          className="px-3 py-1 rounded bg-gray-200"
        >
          İleri
        </button>
      </div>

      <DeleteConfirmModal
        isOpen={!!postToDelete}
        onClose={() => setPostToDelete(null)}
        onConfirm={confirmDelete}
      />

      <FloatingButton to="/new-post" />
    </div>
  );
};

export default Home;
