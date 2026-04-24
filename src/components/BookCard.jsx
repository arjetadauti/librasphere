import React, { useState } from "react";
import { useAppContext } from "../context/AppContext";
import "./BookCard.css";

function Stars({ rating }) {
  const full = Math.round(rating);
  return (
    <span className="stars">
      {"★".repeat(full)}
      {"☆".repeat(5 - full)}
    </span>
  );
}

export function BookCard({ book, onClick }) {
  const { isFavorite, toggleFavorite } = useAppContext();
  const [imgFailed, setImgFailed] = useState(false);
  const fav = isFavorite(book.id);

  return (
    <div className="book-card" onClick={() => onClick(book)}>
      {book.cover && !imgFailed ? (
        <img
          className="book-cover"
          src={book.cover}
          alt={book.title}
          loading="lazy"
          onError={() => setImgFailed(true)}
        />
      ) : (
        <div className="book-cover-placeholder">📖</div>
      )}
      <div className="book-info">
        <div className="book-title">{book.title}</div>
        <div className="book-author">{book.author || "Unknown"}</div>
        {book.genre && <span className="book-genre">{book.genre}</span>}
        {book.rating != null && (
          <div className="book-rating">
            <Stars rating={book.rating} />
            <span>{book.rating.toFixed(1)}</span>
          </div>
        )}
      </div>

      <button
        className={`fav-btn${fav ? " active" : ""}`}
        onClick={(e) => {
          e.stopPropagation();
          toggleFavorite(book.id, book);
        }}
        title={fav ? "Remove from favorites" : "Add to favorites"}
      >
        {fav ? "❤️" : "🤍"}
      </button>
    </div>
  );
}

export function BookListItem({ book, onClick }) {
  const { isFavorite, toggleFavorite } = useAppContext();
  const [imgFailed, setImgFailed] = useState(false);
  const fav = isFavorite(book.id);

  return (
    <div className="book-list-item" onClick={() => onClick(book)}>
      {book.cover && !imgFailed ? (
        <img
          className="book-list-thumb"
          src={book.cover}
          alt={book.title}
          loading="lazy"
          onError={() => setImgFailed(true)}
        />
      ) : (
        <div className="book-list-thumb-ph">📖</div>
      )}
      <div className="book-list-body">
        <div className="book-list-title">{book.title}</div>
        <div className="book-list-meta">
          {book.author || "Unknown"}
          {book.year ? ` · ${book.year}` : ""}
          {book.genre ? ` · ${book.genre}` : ""}
        </div>
        {book.rating != null && (
          <div className="book-rating" style={{ marginBottom: "0.3rem" }}>
            <Stars rating={book.rating} />
            <span>{book.rating.toFixed(1)}</span>
          </div>
        )}
        {book.description && (
          <p className="book-list-desc">{book.description}</p>
        )}
      </div>

      <button
        className={`book-list-fav${fav ? " active" : ""}`}
        onClick={(e) => {
          e.stopPropagation();
          toggleFavorite(book.id, book);
        }}
      >
        {fav ? "❤️" : "🤍"}
      </button>
    </div>
  );
}
