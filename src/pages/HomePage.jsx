import React, {
  useState,
  useMemo,
  useCallback,
  useEffect,
  useRef,
} from "react";
import { useAppContext } from "../context/AppContext";
import { useGoogleBooks } from "../hooks/useGoogleBooks";
import SearchFilter from "../components/SearchFilter";
import { BookCard, BookListItem } from "../components/BookCard";
import BookDetailModal from "../components/BookDetailModal";
import { SkeletonCard, SkeletonRow } from "../components/SkeletonCard";
import "./HomePage.css";

const PER_PAGE = 12;

const SECTIONS = [
  {
    key: "trending",
    label: "Trending Books",
    query: "bestseller fiction 2023",
  },
  {
    key: "classic",
    label: "Classic Books",
    query: "classic literature dickens austen",
  },
  { key: "bookswelike", label: "Books We Love", query: "award winning novels" },
  { key: "romance", label: "Romance", query: "romance novel love story" },
  {
    key: "scifi",
    label: "Science Fiction",
    query: "science fiction space adventure",
  },
  {
    key: "biography",
    label: "Biography",
    query: "biography memoir autobiography",
  },
];

function BookRow({ books, onBookClick }) {
  const rowRef = useRef(null);
  const scroll = (dir) => {
    if (rowRef.current) {
      rowRef.current.scrollBy({ left: dir * 700, behavior: "smooth" });
    }
  };

  return (
    <div className="book-row-wrapper">
      <button className="row-arrow row-arrow-left" onClick={() => scroll(-1)}>
        ‹
      </button>
      <div className="book-row" ref={rowRef}>
        {books.map((book) => (
          <div
            key={book.id}
            className="row-card"
            onClick={() => onBookClick(book)}
          >
            <div className="row-card-cover">
              {book.cover ? (
                <img src={book.cover} alt={book.title} loading="lazy" />
              ) : (
                <div className="row-card-ph">📖</div>
              )}
            </div>
            <button
              className="row-borrow-btn"
              onClick={(e) => {
                e.stopPropagation();
                onBookClick(book);
              }}
            >
              View Details
            </button>
          </div>
        ))}
      </div>
      <button className="row-arrow row-arrow-right" onClick={() => scroll(1)}>
        ›
      </button>
    </div>
  );
}

export default function HomePage() {
  const { localBooks } = useAppContext();
  const {
    apiBooks,
    loading,
    error,
    search: fetchBooks,
    clearApiBooks,
  } = useGoogleBooks();

  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState("");
  const [sort, setSort] = useState("popularity");
  const [view, setView] = useState("grid");
  const [page, setPage] = useState(1);
  const [selectedBook, setSelectedBook] = useState(null);
  const [isSearchMode, setIsSearchMode] = useState(false);
  const [sections, setSections] = useState({});
  const [loadingSec, setLoadingSec] = useState(true);

  useEffect(() => {
    const fetchAllSections = async () => {
      setLoadingSec(true);
      const results = {};

      for (const sec of SECTIONS) {
        try {
          const url =
            `https://openlibrary.org/search.json` +
            `?q=${encodeURIComponent(sec.query)}` +
            `&limit=20` +
            `&fields=key,title,author_name,cover_i,first_publish_year,` +
            `subject,ratings_average,ratings_count,number_of_pages_median`;

          const res = await fetch(url);
          if (!res.ok) throw new Error(`Status: ${res.status}`);
          const data = await res.json();

          results[sec.key] = (data.docs || [])
            .filter((doc) => doc.cover_i)
            .map((doc) => ({
              id: "ol_" + (doc.key?.replace("/works/", "") || Math.random()),
              title: doc.title || "Untitled",
              author: (doc.author_name || [])[0] || "Unknown",
              genre: (doc.subject || [])[0] || "",
              year: doc.first_publish_year || null,
              pages: doc.number_of_pages_median || null,
              rating: doc.ratings_average
                ? parseFloat(doc.ratings_average.toFixed(1))
                : null,
              popularity: doc.ratings_count || 0,
              description: "",
              cover: `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg`,
              source: "openlibrary",
              addedBy: "system",
            }));

          console.log(`✅ ${sec.label}: ${results[sec.key].length} books`);
        } catch (err) {
          console.error(`❌ ${sec.label} failed:`, err.message);
          results[sec.key] = [];
        }
      }

      setSections(results);
      setLoadingSec(false);
    };

    fetchAllSections();
  }, []);

  const filteredBooks = useMemo(() => {
    if (!isSearchMode) return [];
    const seen = new Set();
    const merged = [...localBooks, ...apiBooks].filter((b) => {
      if (seen.has(b.id)) return false;
      seen.add(b.id);
      return true;
    });
    const q = search.toLowerCase();
    const filtered = q
      ? merged.filter(
          (b) =>
            b.title?.toLowerCase().includes(q) ||
            b.author?.toLowerCase().includes(q) ||
            b.genre?.toLowerCase().includes(q),
        )
      : merged;
    const byGenre = genre
      ? filtered.filter((b) => b.genre === genre)
      : filtered;
    const sorted = [...byGenre];
    if (sort === "title") sorted.sort((a, b) => a.title.localeCompare(b.title));
    else if (sort === "rating")
      sorted.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    else if (sort === "popularity")
      sorted.sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
    else if (sort === "newest")
      sorted.sort((a, b) => (b.year || 0) - (a.year || 0));
    return sorted;
  }, [localBooks, apiBooks, search, genre, sort, isSearchMode]);

  const totalPages = Math.ceil(filteredBooks.length / PER_PAGE);
  const pagedBooks = useMemo(
    () => filteredBooks.slice((page - 1) * PER_PAGE, page * PER_PAGE),
    [filteredBooks, page],
  );

  const handleSearch = useCallback(
    async (query) => {
      setSearch(query);
      setPage(1);
      if (query.length >= 2) {
        setIsSearchMode(true);
        await fetchBooks(query);
      } else {
        setIsSearchMode(false);
        clearApiBooks();
      }
    },
    [fetchBooks, clearApiBooks],
  );

  const handleGenreChange = useCallback((g) => {
    setGenre(g);
    setPage(1);
  }, []);
  const handleSortChange = useCallback((s) => {
    setSort(s);
    setPage(1);
  }, []);
  const handleViewChange = useCallback((v) => setView(v), []);
  const goToPage = (n) => {
    setPage(n);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div>
      {}
      <div className="hero-banner">
        <div className="hero-banner-inner">
          <h1 className="hero-title">
            Welcome to <span>LibraSphere</span>
          </h1>
          <p className="hero-sub">
            Discover, share and explore books with readers worldwide.
          </p>
          <div className="hero-search">
            <select className="hero-search-cat">
              <option>All</option>
              <option>Title</option>
              <option>Author</option>
              <option>Genre</option>
            </select>
            <input
              id="hero-search-input"
              type="text"
              placeholder="Search by title, author, or genre…"
              className="hero-search-input"
              defaultValue={search}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSearch(e.target.value.trim());
              }}
            />
            <button
              className="hero-search-btn"
              onClick={() => {
                const val = document
                  .getElementById("hero-search-input")
                  .value.trim();
                handleSearch(val);
              }}
            >
              🔍
            </button>
          </div>
        </div>
      </div>

      {}
      {!isSearchMode && (
        <div className="welcome-section">
          <div className="welcome-inner">
            <p className="welcome-title">Welcome to LibraSphere</p>
            <div className="welcome-cards">
              <div className="welcome-card">
                <div className="welcome-card-icon">📚</div>
                <div>
                  <strong>Explore Books Online</strong>
                  <p>Millions of books available from Open Library</p>
                </div>
              </div>
              <div className="welcome-card">
                <div className="welcome-card-icon">🎯</div>
                <div>
                  <strong>Set a Reading Goal</strong>
                  <p>Track what you read and set yearly reading goals</p>
                </div>
              </div>
              <div className="welcome-card">
                <div className="welcome-card-icon">❤️</div>
                <div>
                  <strong>Save Your Favorites</strong>
                  <p>Organize your favorite books in one place</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="container">
        {}
        {isSearchMode && (
          <>
            <div className="search-mode-header">
              <h2 className="section-title">Search Results</h2>
              <button
                className="btn-outline"
                onClick={() => {
                  setIsSearchMode(false);
                  setSearch("");
                  clearApiBooks();
                  document.getElementById("hero-search-input").value = "";
                }}
              >
                ✕ Clear Search
              </button>
            </div>

            <SearchFilter
              search={search}
              genre={genre}
              sort={sort}
              view={view}
              total={filteredBooks.length}
              onSearch={handleSearch}
              onGenreChange={handleGenreChange}
              onSortChange={handleSortChange}
              onViewChange={handleViewChange}
            />

            {loading && (
              <div className="books-grid">
                {Array.from({ length: 12 }).map((_, i) => (
                  <SkeletonCard key={i} />
                ))}
              </div>
            )}

            {!loading && pagedBooks.length === 0 && (
              <div className="empty-state">
                <div className="empty-icon">📭</div>
                <h3>No books found</h3>
                <p>Try a different search term.</p>
              </div>
            )}

            {!loading && pagedBooks.length > 0 && view === "grid" && (
              <div className="books-grid">
                {pagedBooks.map((book) => (
                  <BookCard
                    key={book.id}
                    book={book}
                    onClick={setSelectedBook}
                  />
                ))}
              </div>
            )}

            {!loading && pagedBooks.length > 0 && view === "list" && (
              <div className="books-list">
                {pagedBooks.map((book) => (
                  <BookListItem
                    key={book.id}
                    book={book}
                    onClick={setSelectedBook}
                  />
                ))}
              </div>
            )}

            {totalPages > 1 && (
              <div className="pagination">
                <button
                  className="page-btn"
                  disabled={page === 1}
                  onClick={() => goToPage(page - 1)}
                >
                  ‹
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (n) => (
                    <button
                      key={n}
                      className={`page-btn${page === n ? " active" : ""}`}
                      onClick={() => goToPage(n)}
                    >
                      {n}
                    </button>
                  ),
                )}
                <button
                  className="page-btn"
                  disabled={page === totalPages}
                  onClick={() => goToPage(page + 1)}
                >
                  ›
                </button>
              </div>
            )}
          </>
        )}

        {!isSearchMode && (
          <>
            {loadingSec
              ? SECTIONS.map((sec) => (
                  <div key={sec.key} className="book-section">
                    <div
                      className="shimmer"
                      style={{
                        width: "160px",
                        height: "20px",
                        marginBottom: "1.1rem",
                        borderRadius: "4px",
                      }}
                    />
                    <SkeletonRow />
                  </div>
                ))
              : SECTIONS.map((sec) => (
                  <div key={sec.key} className="book-section">
                    <h2 className="section-title">{sec.label}</h2>
                    <BookRow
                      books={sections[sec.key] || []}
                      onBookClick={setSelectedBook}
                    />
                  </div>
                ))}
          </>
        )}
      </div>

      {selectedBook && (
        <BookDetailModal
          book={selectedBook}
          onClose={() => setSelectedBook(null)}
        />
      )}
    </div>
  );
}
