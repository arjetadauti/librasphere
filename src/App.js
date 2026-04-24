import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import { AppProvider } from "./context/AppContext";
import { ReadingListProvider } from "./context/ReadingListContext";

import Navbar from "./components/Navbar";
import Toast from "./components/Toast";

import HomePage from "./pages/HomePage";
import FavoritesPage from "./pages/FavoritesPage";
import AddBookPage from "./pages/AddBookPage";
import BookDetailPage from "./pages/BookDetailPage";
import ReadingListPage from "./pages/ReadingListPage";

import "./index.css";

function AppShell() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/favorites" element={<FavoritesPage />} />
        <Route path="/add" element={<AddBookPage />} />
        <Route path="/book/:id" element={<BookDetailPage />} />
        <Route path="/reading-list" element={<ReadingListPage />} /> {}
        <Route path="*" element={<HomePage />} />
      </Routes>
      <Toast />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <ReadingListProvider>
          {" "}
          {}
          <AppShell />
        </ReadingListProvider>{" "}
        {/* ← SHTO */}
      </AppProvider>
    </BrowserRouter>
  );
}
