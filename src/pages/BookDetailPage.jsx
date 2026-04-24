import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import "./BookDetailPage.css";

function Stars({ rating }) {
  const full = Math.round(rating);
  return (
    <span className="stars">
      {"★".repeat(full)}
      {"☆".repeat(5 - full)}
    </span>
  );
}

export default function BookDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { localBooks, isFavorite, toggleFavorite, deleteBook, user } =
    useAppContext();
  const [imgFailed, setImgFailed] = useState(false);

  const book = localBooks.find((b) => b.id === id);
  const fav = book ? isFavorite(book.id) : false;
  const canEdit =
    user && book && (book.addedBy === user.name || book.source === "local");

  if (!book) {
    return (
      <div className="container">
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <h3>Book not found</h3>
          <p>This book may have been removed.</p>
          <button
            className="btn-primary"
            style={{ marginTop: "1.5rem" }}
            onClick={() => navigate("/")}
          >
            Back to Browse
          </button>
        </div>
      </div>
    );
  }

  const handleDelete = () => {
    if (window.confirm("Delete this book? This cannot be undone.")) {
      deleteBook(book.id);
      navigate("/");
    }
  };

  return (
    <div className="container">
      <button className="back-btn" onClick={() => navigate(-1)}>
        ← Back
      </button>

      <div className="detail-page-body">
        <div className="detail-page-cover-wrap">
          {book.cover && !imgFailed ? (
            <img
              className="detail-page-cover"
              src={book.cover}
              alt={book.title}
              onError={() => setImgFailed(true)}
            />
          ) : (
            <div className="detail-page-cover-ph">📖</div>
          )}
        </div>

        <div className="detail-page-info">
          <h1 className="detail-page-title">{book.title}</h1>
          <p className="detail-page-author">by {book.author || "Unknown"}</p>

          <div className="detail-badges">
            {book.genre && (
              <span className="badge badge-genre">{book.genre}</span>
            )}
            {book.year && <span className="badge badge-meta">{book.year}</span>}
            {book.pages && (
              <span className="badge badge-meta">{book.pages} pages</span>
            )}
            {book.source === "user" && (
              <span className="badge badge-user">Community</span>
            )}
          </div>

          {book.rating != null && (
            <div className="detail-page-rating">
              <Stars rating={book.rating} />
              <strong>{book.rating.toFixed(1)}</strong>
              <span className="rating-max">/ 5.0</span>
            </div>
          )}

          {book.description && (
            <p className="detail-page-desc">{book.description}</p>
          )}

          <div className="detail-page-actions">
            <button
              className={`btn-primary${fav ? " btn-fav-active" : ""}`}
              onClick={() => toggleFavorite(book.id, book)}
            >
              {fav ? "❤️ Saved" : "🤍 Save"}
            </button>

            {canEdit && (
              <button
                className="btn-outline"
                onClick={() => navigate("/add", { state: { editBook: book } })}
              >
                ✏️ Edit
              </button>
            )}
            {canEdit && (
              <button className="btn-outline btn-danger" onClick={handleDelete}>
                🗑 Delete
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
