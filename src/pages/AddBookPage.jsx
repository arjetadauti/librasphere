import React, { useRef, useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import "./AddBookPage.css";

const GENRES = [
  "Fiction",
  "Non-Fiction",
  "Mystery",
  "Sci-Fi",
  "Fantasy",
  "Romance",
  "Thriller",
  "Biography",
  "History",
  "Self-Help",
  "Horror",
  "Classic",
  "Children",
  "Young Adult",
  "Science",
  "Philosophy",
];

export default function AddBookPage() {
  const { user, addBook, updateBook } = useAppContext();
  const navigate = useNavigate();
  const location = useLocation();

  const editBook = location.state?.editBook || null;

  const [errors, setErrors] = useState({});
  const [preview, setPreview] = useState(editBook?.cover || "");

  const titleRef = useRef(null);
  const authorRef = useRef(null);
  const genreRef = useRef(null);
  const yearRef = useRef(null);
  const pagesRef = useRef(null);
  const coverRef = useRef(null);
  const descRef = useRef(null);

  useEffect(() => {
    if (!editBook) return;
    if (titleRef.current) titleRef.current.value = editBook.title || "";
    if (authorRef.current) authorRef.current.value = editBook.author || "";
    if (genreRef.current) genreRef.current.value = editBook.genre || "";
    if (yearRef.current) yearRef.current.value = editBook.year || "";
    if (pagesRef.current) pagesRef.current.value = editBook.pages || "";
    if (coverRef.current) coverRef.current.value = editBook.cover || "";
    if (descRef.current) descRef.current.value = editBook.description || "";
  }, [editBook]);

  if (!user) {
    return (
      <div className="container">
        <div className="empty-state">
          <div className="empty-icon">🔒</div>
          <h3>Sign in required</h3>
          <p>Please sign in to add books to the platform.</p>
          <button
            className="btn-primary"
            style={{ marginTop: "1.5rem" }}
            onClick={() => navigate("/")}
          >
            Go to Browse
          </button>
        </div>
      </div>
    );
  }

  const validate = () => {
    const errs = {};
    if (!titleRef.current?.value?.trim()) errs.title = "Title is required.";
    if (!authorRef.current?.value?.trim()) errs.author = "Author is required.";
    const year = parseInt(yearRef.current?.value, 10);
    if (
      yearRef.current?.value &&
      (isNaN(year) || year < 1000 || year > new Date().getFullYear())
    )
      errs.year = "Enter a valid year.";
    const pages = parseInt(pagesRef.current?.value, 10);
    if (pagesRef.current?.value && (isNaN(pages) || pages < 1))
      errs.pages = "Pages must be a positive number.";
    return errs;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setErrors({});

    const book = {
      ...(editBook || {}),
      title: titleRef.current.value.trim(),
      author: authorRef.current.value.trim(),
      genre: genreRef.current.value,
      year: parseInt(yearRef.current.value, 10) || null,
      pages: parseInt(pagesRef.current.value, 10) || null,
      cover: coverRef.current.value.trim() || null,
      description: descRef.current.value.trim(),
      rating: editBook?.rating ?? null,
    };

    if (editBook) updateBook(book);
    else addBook(book);

    navigate("/");
  };

  return (
    <div className="container">
      <h1 className="page-title">{editBook ? "Edit Book" : "Add a Book"}</h1>
      <p className="page-sub">
        {editBook
          ? "Update the details below and save your changes."
          : "Share a book with the LibraSphere community."}
      </p>

      <div className="add-layout">
        {/* Form */}
        <form className="add-form" onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="f-title">
                Title <span className="required">*</span>
              </label>
              <input
                ref={titleRef}
                id="f-title"
                type="text"
                placeholder="Book title"
              />
              {errors.title && (
                <span className="form-error">{errors.title}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="f-author">
                Author <span className="required">*</span>
              </label>
              <input
                ref={authorRef}
                id="f-author"
                type="text"
                placeholder="Author name"
              />
              {errors.author && (
                <span className="form-error">{errors.author}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="f-genre">Genre</label>
              <select ref={genreRef} id="f-genre">
                <option value="">Select genre</option>
                {GENRES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="f-year">Publication Year</label>
              <input
                ref={yearRef}
                id="f-year"
                type="number"
                placeholder="e.g. 2023"
                min="1000"
                max={new Date().getFullYear()}
              />
              {errors.year && <span className="form-error">{errors.year}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="f-pages">Number of Pages</label>
              <input
                ref={pagesRef}
                id="f-pages"
                type="number"
                placeholder="e.g. 320"
                min="1"
              />
              {errors.pages && (
                <span className="form-error">{errors.pages}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="f-cover">Cover Image URL</label>
              <input
                ref={coverRef}
                id="f-cover"
                type="url"
                placeholder="https://…"
                onInput={() =>
                  setPreview(coverRef.current?.value?.trim() || "")
                }
              />
            </div>

            <div className="form-group full-width">
              <label htmlFor="f-desc">Description</label>
              <textarea
                ref={descRef}
                id="f-desc"
                placeholder="A brief description of the book…"
                rows={4}
              />
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn-primary">
              {editBook ? "💾 Save Changes" : "+ Add to LibraSphere"}
            </button>
            <button
              type="button"
              className="btn-outline"
              onClick={() => navigate(editBook ? "/" : -1)}
            >
              Cancel
            </button>
          </div>
        </form>

        <div className="cover-preview-panel">
          <p className="preview-label">Cover Preview</p>
          {preview ? (
            <img
              className="cover-preview-img"
              src={preview}
              alt="Cover preview"
              onError={() => setPreview("")}
            />
          ) : (
            <div className="cover-preview-placeholder">
              <span>📖</span>
              <p>Paste a cover URL to see preview</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
