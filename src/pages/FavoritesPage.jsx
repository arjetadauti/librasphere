import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import { BookCard, BookListItem } from "../components/BookCard";
import BookDetailModal from "../components/BookDetailModal";
import "./FavoritesPage.css";

export default function FavoritesPage() {
  const { localBooks, favorites } = useAppContext();
  const [view, setView] = useState("grid");
  const [selectedBook, setSelectedBook] = useState(null);
  const navigate = useNavigate();

  const favBooks = useMemo(
    () => localBooks.filter((b) => favorites.includes(b.id)),
    [localBooks, favorites],
  );

  return (
    <div className="container">
      <div className="favs-header">
        <div>
          <h1 className="page-title">Your Favorites</h1>
          <p className="page-sub">
            {favBooks.length > 0
              ? `${favBooks.length} book${favBooks.length !== 1 ? "s" : ""} saved ❤️`
              : "Books you love will appear here"}
          </p>
        </div>

        {favBooks.length > 0 && (
          <div className="view-toggle">
            <button
              className={`view-btn${view === "grid" ? " active" : ""}`}
              onClick={() => setView("grid")}
            >
              ⊞
            </button>
            <button
              className={`view-btn${view === "list" ? " active" : ""}`}
              onClick={() => setView("list")}
            >
              ☰
            </button>
          </div>
        )}
      </div>

      {favBooks.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">🤍</div>
          <h3>No favorites yet</h3>
          <p>Tap the heart on any book to save it here.</p>
          <button
            className="btn-primary"
            style={{ marginTop: "1.5rem" }}
            onClick={() => navigate("/")}
          >
            Browse Books
          </button>
        </div>
      )}

      {favBooks.length > 0 && view === "grid" && (
        <div className="books-grid">
          {favBooks.map((book) => (
            <BookCard key={book.id} book={book} onClick={setSelectedBook} />
          ))}
        </div>
      )}

      {favBooks.length > 0 && view === "list" && (
        <div className="books-list">
          {favBooks.map((book) => (
            <BookListItem key={book.id} book={book} onClick={setSelectedBook} />
          ))}
        </div>
      )}

      {selectedBook && (
        <BookDetailModal
          book={selectedBook}
          onClose={() => setSelectedBook(null)}
        />
      )}
    </div>
  );
}
