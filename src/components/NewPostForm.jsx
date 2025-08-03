// src/components/NewPostForm.jsx
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { uploadImage } from '../utils/uploadImage'; // doğru yolu kontrol et!

const NewPostForm = ({ onSubmit }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm();

  const [uploading, setUploading] = useState(false);

  const handleFormSubmit = async (data) => {
    setUploading(true);

    // Fotoğraf yüklendiyse Storage’a gönder
    if (data.imageFile && data.imageFile[0]) {
      try {
        const imageUrl = await uploadImage(data.imageFile[0]);
        data.imageUrl = imageUrl;
      } catch (err) {
        console.error("Fotoğraf yüklenirken hata oluştu:", err);
        alert("Görsel yüklenemedi.");
        setUploading(false);
        return;
      }
    }

    setUploading(false);
    onSubmit(data);
    reset();
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      <div>
        <label className="block font-medium mb-1">Başlık</label>
        <input
          {...register('title', { required: 'Başlık zorunludur' })}
          className="w-full border px-3 py-2 rounded"
          placeholder="Post başlığı"
        />
        {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>}
      </div>

      <div>
        <label className="block font-medium mb-1">İçerik</label>
        <textarea
          {...register('body', { required: 'İçerik zorunludur' })}
          className="w-full border px-3 py-2 rounded"
          placeholder="Post içeriği"
        />
        {errors.body && <p className="text-red-500 text-sm mt-1">{errors.body.message}</p>}
      </div>

      <div>
        <label className="block font-medium mb-1">Fotoğraf Yükle</label>
        <input
          type="file"
          accept="image/*"
          {...register('imageFile')}
          className="w-full"
        />
      </div>

      {/* Opsiyonel: Gizli imageUrl alanı */}
      <input type="hidden" {...register('imageUrl')} />

      <button
        type="submit"
        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        disabled={uploading}
      >
        {uploading ? 'Yükleniyor...' : 'Gönder'}
      </button>
    </form>
  );
};

export default NewPostForm;
