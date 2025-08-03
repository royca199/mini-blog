// src/pages/CreatePost.jsx
import React from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import NewPostForm from "../components/NewPostForm";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";
import { uploadImage } from "../utils/uploadImage"; // 👈 yardımcı fonksiyon

const CreatePost = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const handleNewPost = async (data) => {
    if (!currentUser) return;

    try {
      let imageUrl = "";
      if (data.imageFile) {
        imageUrl = await uploadImage(data.imageFile); // 👈 görseli Firebase'e yükle
      }

      const newPost = {
        title: data.title,
        body: data.body,
        author: currentUser.email,
        userId: currentUser.uid,
        imageUrl, // 👈 görsel linkini post içine ekle
        createdAt: serverTimestamp(),
      };

      await addDoc(collection(db, "posts"), newPost);
      navigate("/");
    } catch (err) {
      console.error("Post kaydedilemedi:", err);
      alert("Post kaydedilirken bir hata oluştu.");
    }
  };

  if (!currentUser) {
    return (
      <div className="max-w-md mx-auto mt-10 text-center text-red-600">
        Bu işlemi yapmak için giriş yapmalısınız.
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto mt-10 p-6 bg-white rounded shadow">
      <h2 className="text-2xl font-bold mb-4">Yeni Blog Yazısı</h2>
      <NewPostForm onSubmit={handleNewPost} />
    </div>
  );
};

export default CreatePost;
