import React, { createContext, useContext, useState, useEffect } from "react";

const SEED_BOOKS = [
  {
    id: "l1",
    title: "The Great Gatsby",
    author: "F. Scott Fitzgerald",
    genre: "Classic",
    year: 1925,
    pages: 180,
    rating: 4.1,
    popularity: 980,
    description:
      "A story of the fabulously wealthy Jay Gatsby and his love for the beautiful Daisy Buchanan, set in the Jazz Age on Long Island.",
    cover: "https://covers.openlibrary.org/b/id/8432599-M.jpg",
    source: "local",
    addedBy: "system",
  },
  {
    id: "l2",
    title: "To Kill a Mockingbird",
    author: "Harper Lee",
    genre: "Classic",
    year: 1960,
    pages: 324,
    rating: 4.3,
    popularity: 1200,
    description:
      "The story of racial injustice and the loss of innocence in the American Deep South, told through the eyes of Scout Finch.",
    cover: "https://covers.openlibrary.org/b/id/8810494-M.jpg",
    source: "local",
    addedBy: "system",
  },
  {
    id: "l3",
    title: "1984",
    author: "George Orwell",
    genre: "Sci-Fi",
    year: 1949,
    pages: 328,
    rating: 4.2,
    popularity: 1100,
    description:
      "A dystopian social science fiction novel about a totalitarian society under constant surveillance by Big Brother.",
    cover: "https://covers.openlibrary.org/b/id/8575111-M.jpg",
    source: "local",
    addedBy: "system",
  },
  {
    id: "l4",
    title: "Pride and Prejudice",
    author: "Jane Austen",
    genre: "Romance",
    year: 1813,
    pages: 432,
    rating: 4.3,
    popularity: 950,
    description:
      "A witty and romantic story following Elizabeth Bennet as she deals with issues of manners, upbringing, morality, education, and marriage.",
    cover: "https://covers.openlibrary.org/b/id/8479576-M.jpg",
    source: "local",
    addedBy: "system",
  },
  {
    id: "l5",
    title: "The Hobbit",
    author: "J.R.R. Tolkien",
    genre: "Fantasy",
    year: 1937,
    pages: 310,
    rating: 4.4,
    popularity: 1300,
    description:
      "The classic adventure of Bilbo Baggins, a hobbit who is swept into an epic quest to reclaim a treasure guarded by a dragon.",
    cover: "https://covers.openlibrary.org/b/id/8406786-M.jpg",
    source: "local",
    addedBy: "system",
  },
  {
    id: "l6",
    title: "Brave New World",
    author: "Aldous Huxley",
    genre: "Sci-Fi",
    year: 1932,
    pages: 311,
    rating: 3.9,
    popularity: 820,
    description:
      "A dystopian novel set in a futuristic World State, whose citizens are environmentally engineered into an intelligence-based social hierarchy.",
    cover: "https://covers.openlibrary.org/b/id/8621405-M.jpg",
    source: "local",
    addedBy: "system",
  },
  {
    id: "l7",
    title: "The Catcher in the Rye",
    author: "J.D. Salinger",
    genre: "Fiction",
    year: 1951,
    pages: 277,
    rating: 3.8,
    popularity: 760,
    description:
      "The story of Holden Caulfield, a teenager from New York City who is expelled from prep school and takes a journey through his identity crisis.",
    cover: "https://covers.openlibrary.org/b/id/8231432-M.jpg",
    source: "local",
    addedBy: "system",
  },
  {
    id: "l8",
    title: "The Alchemist",
    author: "Paulo Coelho",
    genre: "Fiction",
    year: 1988,
    pages: 197,
    rating: 4.0,
    popularity: 1050,
    description:
      "A philosophical novel about a young Andalusian shepherd named Santiago who yearns to travel the world in search of a worldly treasure.",
    cover: "https://covers.openlibrary.org/b/id/8270045-M.jpg",
    source: "local",
    addedBy: "system",
  },
];

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [localBooks, setLocalBooks] = useState(() => {
    try {
      const stored = localStorage.getItem("ls_books");
      if (stored) {
        const parsed = JSON.parse(stored);
        return parsed.filter((b) => b.source === "user");
      }
      return [];
    } catch {
      return [];
    }
  });
  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("ls_favs") || "[]");
    } catch {
      return [];
    }
  });

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("ls_user") || "null");
    } catch {
      return null;
    }
  });

  const [dark, setDark] = useState(
    () => localStorage.getItem("ls_dark") === "1",
  );
  const [toast, setToast] = useState({ msg: "", visible: false });

  useEffect(() => {
    localStorage.setItem("ls_books", JSON.stringify(localBooks));
  }, [localBooks]);

  useEffect(() => {
    localStorage.setItem("ls_favs", JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    if (user) localStorage.setItem("ls_user", JSON.stringify(user));
    else localStorage.removeItem("ls_user");
  }, [user]);

  useEffect(() => {
    localStorage.setItem("ls_dark", dark ? "1" : "0");
    document.documentElement.setAttribute(
      "data-theme",
      dark ? "dark" : "light",
    );
  }, [dark]);

  const showToast = (msg) => {
    setToast({ msg, visible: true });
    setTimeout(() => setToast((t) => ({ ...t, visible: false })), 2800);
  };

  const toggleFavorite = (id, bookData = null) => {
    setFavorites((prev) => {
      if (prev.includes(id)) {
        showToast("Removed from favorites");
        return prev.filter((f) => f !== id);
      }

      if (bookData) {
        setLocalBooks((books) => {
          const exists = books.find((b) => b.id === id);
          if (!exists) return [bookData, ...books];
          return books;
        });
      }
      showToast("Added to favorites ❤️");
      return [...prev, id];
    });
  };

  const isFavorite = (id) => favorites.includes(id);

  const addBook = (book) => {
    const newBook = {
      ...book,
      id: "u_" + Date.now(),
      source: "user",
      popularity: 0,
      addedBy: user?.name || "anonymous",
    };
    setLocalBooks((prev) => [newBook, ...prev]);
    showToast("Book added to LibraSphere 📚");
    return newBook;
  };

  const updateBook = (updatedBook) => {
    setLocalBooks((prev) =>
      prev.map((b) => (b.id === updatedBook.id ? updatedBook : b)),
    );
    showToast("Book updated ✓");
  };

  const deleteBook = (id) => {
    setLocalBooks((prev) => prev.filter((b) => b.id !== id));
    setFavorites((prev) => prev.filter((f) => f !== id));
    showToast("Book deleted");
  };

  const login = (email, password) => {
    const users = JSON.parse(localStorage.getItem("ls_users") || "[]");
    const found = users.find((u) => u.email === email && u.pass === password);
    if (!found) return "Invalid email or password.";
    const u = { name: found.name, email: found.email };
    setUser(u);
    showToast(`Welcome back, ${u.name}! 👋`);
    return null;
  };

  const register = (name, email, password) => {
    const users = JSON.parse(localStorage.getItem("ls_users") || "[]");
    if (users.find((u) => u.email === email))
      return "Email already registered.";
    const newUser = {
      name: name || email.split("@")[0],
      email,
      pass: password,
    };
    localStorage.setItem("ls_users", JSON.stringify([...users, newUser]));
    const u = { name: newUser.name, email: newUser.email };
    setUser(u);
    showToast(`Welcome, ${u.name}! 👋`);
    return null;
  };

  const logout = () => {
    setUser(null);
    showToast("Signed out");
  };

  return (
    <AppContext.Provider
      value={{
        localBooks,
        setLocalBooks,
        favorites,
        toggleFavorite,
        isFavorite,
        user,
        login,
        register,
        logout,
        dark,
        setDark,
        toast,
        addBook,
        updateBook,
        deleteBook,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppContext must be used inside AppProvider");
  return ctx;
}
