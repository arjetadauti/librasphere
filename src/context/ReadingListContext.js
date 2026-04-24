import React, { createContext, useContext, useState, useEffect } from "react";

const ReadingListContext = createContext(null);

export const SHELVES = {
  want: { key: "want", label: "Want to Read", icon: "📚" },
  reading: { key: "reading", label: "Currently Reading", icon: "📖" },
  read: { key: "read", label: "Already Read", icon: "✅" },
};

export function ReadingListProvider({ children }) {
  const [readingList, setReadingList] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("ls_readinglist") || "{}");
    } catch {
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem("ls_readinglist", JSON.stringify(readingList));
  }, [readingList]);

  // Shto librin ne shelf
  const addToShelf = (shelf, book) => {
    setReadingList((prev) => ({
      ...prev,
      [book.id]: { shelf, book },
    }));
  };

  // Heq the book nga reading list
  const removeFromShelf = (bookId) => {
    setReadingList((prev) => {
      const next = { ...prev };
      delete next[bookId];
      return next;
    });
  };

  // Kontrollo cilin shelf is the book
  const getShelf = (bookId) => readingList[bookId]?.shelf || null;

  // take all books in a shelf
  const getBooksInShelf = (shelf) =>
    Object.values(readingList)
      .filter((item) => item.shelf === shelf)
      .map((item) => item.book);

  // Numri total
  const totalBooks = Object.keys(readingList).length;

  return (
    <ReadingListContext.Provider
      value={{
        readingList,
        addToShelf,
        removeFromShelf,
        getShelf,
        getBooksInShelf,
        totalBooks,
        SHELVES,
      }}
    >
      {children}
    </ReadingListContext.Provider>
  );
}

export function useReadingList() {
  const ctx = useContext(ReadingListContext);
  if (!ctx)
    throw new Error("useReadingList must be used inside ReadingListProvider");
  return ctx;
}
