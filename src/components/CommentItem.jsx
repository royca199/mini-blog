// src/components/CommentItem.jsx
import React, { memo } from 'react';

const CommentItem = memo(({ comment, currentUser, onEdit, onDelete, onLike, isEditing, editedText, onEditChange, onSaveEdit, onCancelEdit, formatDate }) => {
  return (
    <div className="mb-4 p-4 bg-gray-100 dark:bg-gray-800 rounded relative">
      <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{comment.userEmail}</p>

      {isEditing ? (
        <>
          <textarea
            value={editedText}
            onChange={(e) => onEditChange(e.target.value)}
            className="w-full border p-2 rounded mb-2 dark:bg-gray-900 dark:text-white"
          />
          <div className="flex gap-2">
            <button onClick={onSaveEdit} className="text-sm text-blue-600 hover:underline">💾 Kaydet</button>
            <button onClick={onCancelEdit} className="text-sm text-gray-600 hover:underline">❌ Vazgeç</button>
          </div>
        </>
      ) : (
        <>
          <p className="text-gray-700 dark:text-gray-300">{comment.text}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{formatDate(comment.createdAt)}</p>
        </>
      )}

      {currentUser?.uid === comment.userId && !isEditing && (
        <div className="absolute top-2 right-2 flex gap-2">
          <button onClick={() => onEdit(comment)} className="text-xs text-yellow-600 hover:underline">✏️ Düzenle</button>
          <button onClick={() => onDelete(comment.id)} className="text-xs text-red-500 hover:underline">🗑️ Sil</button>
        </div>
      )}

      <button
        onClick={() => onLike(comment)}
        className="text-xs mt-2 text-blue-500 hover:underline"
      >
        {comment.likes?.includes(currentUser?.uid) ? '❤️ Beğenildi' : '🤍 Beğen'}
        {comment.likes?.length > 0 && ` (${comment.likes.length})`}
      </button>
    </div>
  );
});

export default CommentItem;
