import { useState, useCallback, useRef } from "react";

function getCover(coverId, size = "M") {
  if (!coverId) return null;
  return `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg`;
}

function mapOpenLibraryBook(doc) {
  return {
    id: "ol_" + (doc.key?.replace("/works/", "") || Date.now() + Math.random()),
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
    cover: getCover(doc.cover_i),
    source: "openlibrary",
    addedBy: "system",
  };
}

export function useGoogleBooks() {
  const [apiBooks, setApiBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const abortRef = useRef(null);

  const search = useCallback(async (query) => {
    if (!query || query.trim().length < 1) return;

    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();

    setLoading(true);
    setError(null);

    try {
      const url =
        `https://openlibrary.org/search.json` +
        `?q=${encodeURIComponent(query.trim())}` +
        `&limit=40` +
        `&fields=key,title,author_name,cover_i,first_publish_year,` +
        `subject,ratings_average,ratings_count,number_of_pages_median`;

      const res = await fetch(url, { signal: abortRef.current.signal });
      if (!res.ok) throw new Error(`Open Library error: ${res.status}`);

      const data = await res.json();
      console.log(
        `Open Library: ${data.numFound} total, ${data.docs?.length} returned for "${query}"`,
      );

      const books = (data.docs || [])
        .filter((doc) => doc.cover_i)
        .map(mapOpenLibraryBook);

      if (books.length > 0) {
        setApiBooks(books);
      } else {
        setApiBooks([]);
        setError("No books found. Try a different search term.");
      }
    } catch (err) {
      if (err.name === "AbortError") return;
      console.error("Open Library search failed:", err.message);
      setError("Could not fetch books. Please check your connection.");
      setApiBooks([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const clearApiBooks = useCallback(() => {
    setApiBooks([]);
    setError(null);
  }, []);

  return { apiBooks, loading, error, search, clearApiBooks };
}
