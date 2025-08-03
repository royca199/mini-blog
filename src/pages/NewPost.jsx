import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { uploadImage } from '../utils/uploadImage'; // 👈 görseli yükleyen yardımcı fonksiyon

const NewPost = () => {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [imageFile, setImageFile] = useState(null); // 👈 yeni state
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!currentUser) {
      alert('Giriş yapmadan post ekleyemezsiniz.');
      return;
    }

    try {
      let imageUrl = '';
      if (imageFile) {
        imageUrl = await uploadImage(imageFile); // 👈 Storage’a yükle ve url al
      }

      const newPost = {
        title,
        body,
        imageUrl,
        userId: currentUser.uid,
        email: currentUser.email,
        createdAt: serverTimestamp(),
      };

      await addDoc(collection(db, 'posts'), newPost);
      navigate('/');
    } catch (error) {
      console.error('Post eklenirken hata:', error);
      alert('Post gönderilirken hata oluştu.');
    }
  };

  return (
    <div className="max-w-md mx-auto mt-8 p-4 bg-white rounded shadow">
      <h2 className="text-2xl font-bold mb-4">Yeni Blog Yazısı Ekle</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          placeholder="Başlık"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full border p-2 rounded"
          required
        />
        <textarea
          placeholder="İçerik"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className="w-full border p-2 rounded h-32"
          required
        />

        {/* 👇 Fotoğraf seçme alanı */}
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setImageFile(e.target.files[0])}
          className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
        />

        <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
          Gönder
        </button>
      </form>
    </div>
  );
};

export default NewPost;
