// src/components/FloatingButton.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';

const FloatingButton = ({ to }) => {
  return (
    <Link
      to={to}
      className="fixed bottom-6 right-6 bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 transition-all"
    >
      <Plus size={24} />
    </Link>
  );
};

export default FloatingButton;
