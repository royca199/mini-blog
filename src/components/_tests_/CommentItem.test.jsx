import { render, screen, fireEvent } from '@testing-library/react';
import CommentItem from '../CommentItem';

const mockComment = {
  id: '1',
  userEmail: 'test@example.com',
  userId: '123',
  text: 'Bu bir test yorumudur.',
  likes: ['123'],
  createdAt: { toDate: () => new Date('2024-01-01T12:00:00Z') },
};

const mockUser = { uid: '123' };

describe('CommentItem Bileşeni', () => {
  it('yorum metnini ve e-posta adresini gösterir', () => {
    render(
      <CommentItem
        comment={mockComment}
        currentUser={mockUser}
        onEdit={() => {}}
        onDelete={() => {}}
        onLike={() => {}}
        isEditing={false}
        editedText=""
        onEditChange={() => {}}
        onSaveEdit={() => {}}
        onCancelEdit={() => {}}
        formatDate={() => '01.01.2024 15:00'}
      />
    );

    expect(screen.getByText(/test@example.com/i)).toBeInTheDocument();
    expect(screen.getByText(/Bu bir test yorumudur/i)).toBeInTheDocument();
    expect(screen.getByText(/Beğenildi/)).toBeInTheDocument();
  });

  it('beğeni butonuna tıklanınca onLike çağrılır', () => {
    const onLikeMock = jest.fn();

    render(
      <CommentItem
        comment={mockComment}
        currentUser={mockUser}
        onEdit={() => {}}
        onDelete={() => {}}
        onLike={onLikeMock}
        isEditing={false}
        editedText=""
        onEditChange={() => {}}
        onSaveEdit={() => {}}
        onCancelEdit={() => {}}
        formatDate={() => '01.01.2024 15:00'}
      />
    );

    fireEvent.click(screen.getByText(/Beğenildi/i));
    expect(onLikeMock).toHaveBeenCalledTimes(1);
  });

  it('kullanıcı kendi yorumunu görüyorsa düzenle ve sil butonları görünür', () => {
    render(
      <CommentItem
        comment={mockComment}
        currentUser={mockUser}
        onEdit={() => {}}
        onDelete={() => {}}
        onLike={() => {}}
        isEditing={false}
        editedText=""
        onEditChange={() => {}}
        onSaveEdit={() => {}}
        onCancelEdit={() => {}}
        formatDate={() => '01.01.2024 15:00'}
      />
    );

    expect(screen.getByText(/Düzenle/i)).toBeInTheDocument();
    expect(screen.getByText(/Sil/i)).toBeInTheDocument();
  });

  it('isEditing true olduğunda textarea ve kaydet/vazgeç butonları görünür', () => {
    render(
      <CommentItem
        comment={mockComment}
        currentUser={mockUser}
        onEdit={() => {}}
        onDelete={() => {}}
        onLike={() => {}}
        isEditing={true}
        editedText="Yeni yorum"
        onEditChange={() => {}}
        onSaveEdit={() => {}}
        onCancelEdit={() => {}}
        formatDate={() => '01.01.2024 15:00'}
      />
    );

    expect(screen.getByRole('textbox')).toBeInTheDocument();
    expect(screen.getByText(/Kaydet/i)).toBeInTheDocument();
    expect(screen.getByText(/Vazgeç/i)).toBeInTheDocument();
  });

  it('Kaydet ve Vazgeç butonları çalışıyor mu', () => {
    const onSave = jest.fn();
    const onCancel = jest.fn();
    const onEditChange = jest.fn();

    render(
      <CommentItem
        comment={mockComment}
        currentUser={mockUser}
        onEdit={() => {}}
        onDelete={() => {}}
        onLike={() => {}}
        isEditing={true}
        editedText="Yeni yorum"
        onEditChange={onEditChange}
        onSaveEdit={onSave}
        onCancelEdit={onCancel}
        formatDate={() => '01.01.2024 15:00'}
      />
    );

    fireEvent.click(screen.getByText(/Kaydet/i));
    expect(onSave).toHaveBeenCalled();

    fireEvent.click(screen.getByText(/Vazgeç/i));
    expect(onCancel).toHaveBeenCalled();
  });
});
