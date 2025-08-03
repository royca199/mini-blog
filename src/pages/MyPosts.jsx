// src/pages/MyPosts.jsx
import React, { useEffect, useState } from 'react';
import { collection, query, where, getDocs, updateDoc, doc, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import PostCard from '../components/PostCard';

const MyPosts = () => {
  const { currentUser } = useAuth();
  const [myPosts, setMyPosts] = useState([]);
  const [editingPostId, setEditingPostId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editBody, setEditBody] = useState('');
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchMyPosts = async () => {
      try {
        const q = query(collection(db, 'posts'), where('userId', '==', currentUser.uid));
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        setMyPosts(data);
      } catch (err) {
        console.error('Postlar alınamadı:', err);
      } finally {
        setLoading(false);
      }
    };

    if (currentUser) fetchMyPosts();
  }, [currentUser]);

  const handleDelete = async (id) => {
    try {
      await deleteDoc(doc(db, 'posts', id));
      setMyPosts((prev) => prev.filter((post) => post.id !== id));
    } catch (err) {
      console.error('Silme hatası:', err);
      alert('Silme işlemi başarısız oldu.');
    }
  };

  const startEditing = (post) => {
    setEditingPostId(post.id);
    setEditTitle(post.title);
    setEditBody(post.body);
  };

  const handleUpdate = async () => {
    setUpdating(true);
    setError('');
    try {
      const postRef = doc(db, 'posts', editingPostId);
      await updateDoc(postRef, {
        title: editTitle,
        body: editBody,
        updatedAt: new Date()
      });

      setMyPosts((prev) =>
        prev.map((post) =>
          post.id === editingPostId ? { ...post, title: editTitle, body: editBody } : post
        )
      );
      setEditingPostId(null);
    } catch (err) {
      console.error('Güncelleme hatası:', err);
      setError('Güncelleme başarısız oldu.');
    } finally {
      setUpdating(false);
    }
  };

  if (!currentUser) return <p>Bu sayfayı görüntülemek için giriş yapmalısınız.</p>;
  if (loading) return <p>Yükleniyor...</p>;

  return (
    <div className="max-w-screen-md mx-auto p-4">
      <h2 className="text-2xl font-bold mb-4">Benim Gönderilerim</h2>
      {myPosts.length === 0 ? (
        <p>Henüz gönderiniz yok.</p>
      ) : (
        myPosts.map((post) =>
          editingPostId === post.id ? (
            <div key={post.id} className="bg-white shadow p-4 rounded mb-4">
              <input
                type="text"
                className="border p-2 w-full mb-2"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
              />
              <textarea
                className="border p-2 w-full mb-2"
                rows={4}
                value={editBody}
                onChange={(e) => setEditBody(e.target.value)}
              />
              {error && <p className="text-red-600 text-sm">{error}</p>}
              {updating && <p className="text-gray-600 text-sm">Kaydediliyor...</p>}
              <div className="flex gap-3 mt-2">
                <button
                  onClick={handleUpdate}
                  className="bg-blue-600 text-white px-4 py-1 rounded hover:bg-blue-700"
                >
                  💾 Kaydet
                </button>
                <button
                  onClick={() => setEditingPostId(null)}
                  className="bg-gray-300 px-4 py-1 rounded"
                >
                  ❌ İptal
                </button>
              </div>
            </div>
          ) : (
            <div key={post.id} className="mb-6">
              <PostCard
                post={post}
                authorName={currentUser.email}
                onDelete={handleDelete} // ✅ Silme fonksiyonunu ekledik
              />
              <div className="flex justify-end mt-1">
                <button
                  onClick={() => startEditing(post)}
                  className="text-yellow-600 hover:text-yellow-700 text-sm flex items-center gap-1"
                >
                  ✏️ Düzenle
                </button>
              </div>
            </div>
          )
        )
      )}
    </div>
  );
};

export default MyPosts;
