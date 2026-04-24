import React, { createContext, useContext, useState, useEffect } from "react";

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
