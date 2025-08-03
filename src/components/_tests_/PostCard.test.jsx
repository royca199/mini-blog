import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import PostCard from '../PostCard';
import { FavoritesContext } from '../../context/FavoritesContext';


const mockPost = {
  id: 1,
  title: 'Test Başlığı',
  body: 'Test içeriği',
};

const mockToggleFavorite = jest.fn();
const mockOnDelete = jest.fn();

const renderWithContext = (isFavorited = false) => {
  render(
    <BrowserRouter>
      <FavoritesContext.Provider
        value={{
          favorites: isFavorited ? [mockPost] : [],
          toggleFavorite: mockToggleFavorite,
        }}
      >
        <PostCard post={mockPost} onDelete={mockOnDelete} />
      </FavoritesContext.Provider>
    </BrowserRouter>
  );
};

describe('PostCard Bileşeni', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('başlık ve içerik görünür', () => {
    renderWithContext();
    expect(screen.getByText(/Test Başlığı/i)).toBeInTheDocument();
    expect(screen.getByText(/Test içeriği/i)).toBeInTheDocument();
  });

  test('favorilere ekle tıklanınca toggleFavorite çağrılır', () => {
    renderWithContext();
    fireEvent.click(screen.getByText(/Favorilere Ekle/i));
    expect(mockToggleFavorite).toHaveBeenCalledWith(mockPost);
  });

  test('favorilerden çıkar butonu görünüyor ve çalışıyor', () => {
    renderWithContext(true);
    fireEvent.click(screen.getByText(/Favorilerden Çıkar/i));
    expect(mockToggleFavorite).toHaveBeenCalledWith(mockPost);
  });

  test('sil butonu çalışıyor', () => {
    renderWithContext();
    fireEvent.click(screen.getByText(/Sil/i));
    expect(mockOnDelete).toHaveBeenCalledWith(mockPost.id);
  });
});
