import React, { useState } from "react";
import { useReadingList, SHELVES } from "../context/ReadingListContext";
import { BookCard, BookListItem } from "../components/BookCard";
import BookDetailModal from "../components/BookDetailModal";
import "./ReadingListPages.css";

export default function ReadingListPage() {
  const { getBooksInShelf, totalBooks } = useReadingList();
  const [activeShelf, setActiveShelf] = useState("want");
  const [selectedBook, setSelectedBook] = useState(null);
  const [view, setView] = useState("grid");

  const books = getBooksInShelf(activeShelf);

  return (
    <div className="container">
      <h1 className="page-title">My Books</h1>
      <p className="page-sub">
        {totalBooks > 0
          ? `${totalBooks} book${totalBooks !== 1 ? "s" : ""} in your library`
          : "Start adding books to your shelves"}
      </p>

      <div className="shelf-tabs">
        {Object.values(SHELVES).map((shelf) => {
          const count = getBooksInShelf(shelf.key).length;
          return (
            <button
              key={shelf.key}
              className={`shelf-tab${activeShelf === shelf.key ? " active" : ""}`}
              onClick={() => setActiveShelf(shelf.key)}
            >
              {shelf.icon} {shelf.label}
              {count > 0 && <span className="shelf-count">{count}</span>}
            </button>
          );
        })}

        <div className="view-toggle" style={{ marginLeft: "auto" }}>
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
      </div>

      {books.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">{SHELVES[activeShelf].icon}</div>
          <h3>No books here yet</h3>
          <p>
            Open any book and click
            <strong> "{SHELVES[activeShelf].label}"</strong> to add it.
          </p>
        </div>
      )}

      {books.length > 0 && view === "grid" && (
        <div className="books-grid" style={{ marginTop: "1.5rem" }}>
          {books.map((book) => (
            <BookCard key={book.id} book={book} onClick={setSelectedBook} />
          ))}
        </div>
      )}

      {books.length > 0 && view === "list" && (
        <div className="books-list" style={{ marginTop: "1.5rem" }}>
          {books.map((book) => (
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
