// src/pages/PostDetail.jsx
import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  collection,
  addDoc,
  query,
  where,
  onSnapshot,
  deleteDoc,
  doc,
  updateDoc,
  serverTimestamp,
  getDoc,
} from 'firebase/firestore';
import { db } from '../firebase';
import CommentDeleteModal from '../components/CommentDeleteModal';
import CommentItem from '../components/CommentItem';

const PostDetail = () => {
  const { id } = useParams();
  const { currentUser } = useAuth();

  const [post, setPost] = useState(null);
  const [commentsRaw, setCommentsRaw] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newComment, setNewComment] = useState('');
  const [commentToDelete, setCommentToDelete] = useState(null);
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editedText, setEditedText] = useState('');

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const docRef = doc(db, 'posts', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setPost({ id: docSnap.id, ...docSnap.data() });
        } else {
          setError('Post bulunamadı.');
        }
      } catch {
        setError('Post detayları yüklenemedi.');
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [id]);

  useEffect(() => {
    const q = query(collection(db, 'comments'), where('postId', '==', id));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setCommentsRaw(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, [id]);

  const comments = useMemo(() => {
    return [...commentsRaw].sort((a, b) => {
      const aDate = a.createdAt?.toDate?.() ?? new Date(0);
      const bDate = b.createdAt?.toDate?.() ?? new Date(0);
      return aDate - bDate;
    });
  }, [commentsRaw]);

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      await addDoc(collection(db, 'comments'), {
        postId: id,
        userId: currentUser.uid,
        userEmail: currentUser.email,
        text: newComment,
        createdAt: serverTimestamp(),
        likes: []
      });
      setNewComment('');
    } catch {
      alert('Yorum gönderilirken hata oluştu.');
    }
  };

  const handleDeleteComment = useCallback((commentId) => {
    setCommentToDelete(commentId);
  }, []);

  const confirmDeleteComment = useCallback(async () => {
    try {
      await deleteDoc(doc(db, 'comments', commentToDelete));
      setCommentToDelete(null);
    } catch {
      alert('Yorum silinirken hata oluştu.');
    }
  }, [commentToDelete]);

  const handleEditComment = useCallback((comment) => {
    setEditingCommentId(comment.id);
    setEditedText(comment.text);
  }, []);

  const cancelEdit = useCallback(() => {
    setEditingCommentId(null);
    setEditedText('');
  }, []);

  const saveEditedComment = useCallback(async () => {
    try {
      const ref = doc(db, 'comments', editingCommentId);
      await updateDoc(ref, { text: editedText });
      setEditingCommentId(null);
      setEditedText('');
    } catch {
      alert('Yorum güncellenirken hata oluştu.');
    }
  }, [editingCommentId, editedText]);

  const toggleLike = useCallback(async (comment) => {
    const ref = doc(db, 'comments', comment.id);
    const alreadyLiked = comment.likes?.includes(currentUser.uid);
    const newLikes = alreadyLiked
      ? comment.likes.filter((uid) => uid !== currentUser.uid)
      : [...(comment.likes || []), currentUser.uid];
    try {
      await updateDoc(ref, { likes: newLikes });
    } catch {
      alert('Beğeni işlemi başarısız oldu.');
    }
  }, [currentUser]);

  const formatDate = (timestamp) => {
    if (!timestamp?.toDate) return '';
    const date = timestamp.toDate();
    return `${date.toLocaleDateString('tr-TR')} ${date.toLocaleTimeString('tr-TR', {
      hour: '2-digit',
      minute: '2-digit',
    })}`;
  };

  if (loading) return <p className="text-gray-600 dark:text-gray-300">Yükleniyor...</p>;
  if (error) return <p className="text-red-600 dark:text-red-400">{error}</p>;
  if (!post) return <p className="text-gray-600 dark:text-gray-300">Post bulunamadı.</p>;

  const imageFromBody = post.body?.match(/(https?:\/\/.*\.(?:png|jpg|jpeg|gif|webp))/)?.[0];
  const displayImage = post.imageUrl || imageFromBody;

  return (
    <div className="max-w-screen-lg mx-auto p-4">
      {/* Görsel + metin yan yana (responsive) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10 items-start">
        {displayImage && (
          <img
            src={displayImage}
            alt="Post görseli"
            className="w-full h-auto max-h-[500px] object-contain rounded shadow transition-all duration-300 transform hover:-translate-y-1 hover:scale-105 hover:shadow-2xl"
          />
        )}

        <div>
          <h1 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">{post.title}</h1>
          <p className="mb-3 text-sm text-gray-500 dark:text-gray-400">
            ✍️ <strong>{post.email}</strong>
          </p>
          <p className="text-gray-800 dark:text-gray-300 whitespace-pre-line">{post.body}</p>
        </div>
      </div>

      {/* Yorumlar */}
      <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Yorumlar</h2>

      {comments.map((comment) => (
        <CommentItem
          key={comment.id}
          comment={comment}
          currentUser={currentUser}
          onEdit={handleEditComment}
          onDelete={handleDeleteComment}
          onLike={toggleLike}
          isEditing={editingCommentId === comment.id}
          editedText={editedText}
          onEditChange={setEditedText}
          onSaveEdit={saveEditedComment}
          onCancelEdit={cancelEdit}
          formatDate={formatDate}
        />
      ))}

      {currentUser && (
        <form onSubmit={handleCommentSubmit} className="mt-6 space-y-2">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            className="w-full border p-2 rounded dark:bg-gray-900 dark:text-white"
            placeholder="Yorumunuzu yazın..."
          />
          <button
            type="submit"
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Gönder
          </button>
        </form>
      )}

      <CommentDeleteModal
        isOpen={!!commentToDelete}
        onClose={() => setCommentToDelete(null)}
        onConfirm={confirmDeleteComment}
      />
    </div>
  );
};

export default PostDetail;
