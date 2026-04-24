import React, { useRef, useState, useEffect } from "react";
import { useDebounce } from "../hooks/useDebounce";
import "./SearchFilter.css";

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

export default function SearchFilter({
  search,
  genre,
  sort,
  view,
  total,
  onSearch,
  onGenreChange,
  onSortChange,
  onViewChange,
}) {
  const inputRef = useRef(null);
  const [inputValue, setInputValue] = useState(search);

  const debouncedValue = useDebounce(inputValue, 500);

  useEffect(() => {
    if (debouncedValue !== search) {
      onSearch(debouncedValue);
    }
  }, [debouncedValue]);

  const handleClear = () => {
    setInputValue("");
    onSearch("");
    inputRef.current?.focus();
  };

  return (
    <div className="search-filter-wrapper">
      <div className="search-bar">
        <span className="search-icon">🔍</span>
        <input
          ref={inputRef}
          type="text"
          className="search-input"
          placeholder="Search by title, author, or genre…"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
        />
        {inputValue && (
          <button className="clear-btn" onClick={handleClear}>
            ✕
          </button>
        )}
        <button className="search-btn" onClick={() => onSearch(inputValue)}>
          Search
        </button>
      </div>

      <div className="filter-row">
        <select
          className="filter-select"
          value={genre}
          onChange={(e) => onGenreChange(e.target.value)}
        >
          <option value="">All Genres</option>
          {GENRES.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>

        <select
          className="filter-select"
          value={sort}
          onChange={(e) => onSortChange(e.target.value)}
        >
          <option value="popularity">Most Popular</option>
          <option value="rating">Top Rated</option>
          <option value="title">Title A–Z</option>
          <option value="newest">Newest First</option>
        </select>

        <span className="results-count">
          {total} book{total !== 1 ? "s" : ""}
        </span>

        <div className="view-toggle">
          <button
            className={`view-btn${view === "grid" ? " active" : ""}`}
            onClick={() => onViewChange("grid")}
          >
            ⊞
          </button>
          <button
            className={`view-btn${view === "list" ? " active" : ""}`}
            onClick={() => onViewChange("list")}
          >
            ☰
          </button>
        </div>
      </div>
    </div>
  );
}
