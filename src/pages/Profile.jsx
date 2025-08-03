import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import {
  doc,
  getDoc,
  updateDoc
} from 'firebase/firestore';

const Profile = () => {
  const { currentUser } = useAuth();
  const [userData, setUserData] = useState(null);
  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');

  useEffect(() => {
    const fetchUserData = async () => {
      const docRef = doc(db, 'users', currentUser.uid);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        setUserData({ id: docSnap.id, ...data });
        setDisplayName(data.displayName || '');
        setBio(data.bio || '');
      }
    };

    if (currentUser) fetchUserData();
  }, [currentUser]);

  const handleSave = async () => {
    try {
      await updateDoc(doc(db, 'users', userData.id), {
        displayName,
        bio
      });
      //alert('Profil güncellendi!');
      setEditing(false);
      setUserData({ ...userData, displayName, bio });
    } catch (err) {
      console.error('Güncelleme hatası:', err);
      alert('Güncellenemedi.');
    }
  };

  if (!currentUser) return <p>Giriş yapmalısınız.</p>;
  if (!userData) return <p>Yükleniyor...</p>;

  return (
    <div className="max-w-xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Profil</h1>
      <p>📧 <strong>Email:</strong> {currentUser.email}</p>

      {editing ? (
        <>
          <div className="mt-4">
            <label className="block text-sm font-medium">İsim</label>
            <input
              className="border p-2 w-full rounded"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
          </div>
          <div className="mt-2">
            <label className="block text-sm font-medium">Biyografi</label>
            <textarea
              className="border p-2 w-full rounded"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
          </div>
          <div className="flex gap-3 mt-4">
            <button
              onClick={handleSave}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              Kaydet
            </button>
            <button
              onClick={() => setEditing(false)}
              className="bg-gray-300 px-4 py-2 rounded"
            >
              İptal
            </button>
          </div>
        </>
      ) : (
        <>
          <p>👤 <strong>İsim:</strong> {userData.displayName || 'Tanımsız'}</p>
          <p>📖 <strong>Biyografi:</strong> {userData.bio || 'Henüz yazılmadı.'}</p>
          <button
            onClick={() => setEditing(true)}
            className="mt-4 bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-600"
          >
            Profili Düzenle
          </button>
        </>
      )}
    </div>
  );
};

export default Profile;
