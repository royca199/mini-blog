import React from 'react';

const Error = ({ message }) => {
  return (
    <div className="text-center py-10 text-red-600 font-semibold">
      Hata: {message || 'Bir şeyler yanlış gitti.'}
    </div>
  );
};

export default Error;
