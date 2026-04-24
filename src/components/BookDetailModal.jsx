import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import { useReadingList, SHELVES } from "../context/ReadingListContext"; // ← SHTO
import "./BookDetailModal.css";

function Stars({ rating }) {
  const full = Math.round(rating);
  return (
    <span className="stars">
      {"★".repeat(full)}
      {"☆".repeat(5 - full)}
    </span>
  );
}

export default function BookDetailModal({ book, onClose }) {
  const { isFavorite, toggleFavorite, deleteBook, user } = useAppContext();
  const { getShelf, addToShelf, removeFromShelf } = useReadingList(); // ← SHTO
  const [imgFailed, setImgFailed] = useState(false);
  const navigate = useNavigate();

  const fav = isFavorite(book.id);
  const currentShelf = getShelf(book.id);
  const canEdit =
    user && (book.addedBy === user.name || book.source === "local");

  const handleOverlay = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  const handleDelete = () => {
    if (window.confirm("Delete this book? This cannot be undone.")) {
      deleteBook(book.id);
      onClose();
    }
  };

  const handleEdit = () => {
    onClose();
    navigate("/add", { state: { editBook: book } });
  };

  return (
    <div className="modal-overlay" onClick={handleOverlay}>
      <div className="detail-modal">
        {/* Header */}
        <div className="detail-header">
          <span className="detail-header-title">Book Details</span>
          <button className="btn-close" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="detail-body">
          {book.cover && !imgFailed ? (
            <img
              className="detail-cover"
              src={book.cover}
              alt={book.title}
              onError={() => setImgFailed(true)}
            />
          ) : (
            <div className="detail-cover-ph">📖</div>
          )}

          <div className="detail-info">
            <h2 className="detail-title">{book.title}</h2>
            <p className="detail-author">by {book.author || "Unknown"}</p>

            <div className="detail-badges">
              {book.genre && (
                <span className="badge badge-genre">{book.genre}</span>
              )}
              {book.year && (
                <span className="badge badge-meta">{book.year}</span>
              )}
              {book.pages && (
                <span className="badge badge-meta">{book.pages} pages</span>
              )}
              {book.source === "user" && (
                <span className="badge badge-user">Community</span>
              )}
            </div>

            {book.rating != null && (
              <div className="detail-rating">
                <Stars rating={book.rating} />
                <strong>{book.rating.toFixed(1)}</strong>
                <span className="detail-rating-max">/ 5.0</span>
              </div>
            )}

            {book.description && (
              <p className="detail-desc">{book.description}</p>
            )}

            <div className="detail-actions">
              <button
                className={`btn-primary${fav ? " btn-fav-active" : ""}`}
                onClick={() => toggleFavorite(book.id, book)}
              >
                {fav ? "❤️ Saved" : "🤍 Save"}
              </button>

              <div className="shelf-dropdown">
                <select
                  className="shelf-select"
                  value={currentShelf || ""}
                  onChange={(e) => {
                    if (e.target.value === "") {
                      removeFromShelf(book.id);
                    } else {
                      addToShelf(e.target.value, book);
                    }
                  }}
                >
                  <option value="">+ Add to Shelf</option>
                  {Object.values(SHELVES).map((s) => (
                    <option key={s.key} value={s.key}>
                      {s.icon} {s.label}
                    </option>
                  ))}
                </select>
              </div>

              {canEdit && (
                <button className="btn-outline" onClick={handleEdit}>
                  ✏️ Edit
                </button>
              )}
              {canEdit && (
                <button
                  className="btn-outline btn-danger"
                  onClick={handleDelete}
                >
                  🗑 Delete
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
