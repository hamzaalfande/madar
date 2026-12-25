"use client";

import { useEffect, useState } from "react";

type Book = {
  id: string;
  title: string;
  author: string;
  category: string;
  description: string;
  file_url: string;
  published_at: string | null;
};

export default function BooksSection() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch("/api/books", { cache: "no-store" })
      .then((response) => response.ok ? response.json() : Promise.reject())
      .then((data) => setBooks(Array.isArray(data.books) ? data.books : []))
      .catch(() => setBooks([]))
      .finally(() => setLoaded(true));
  }, []);

  return (
    <div className="books-grid" aria-live="polite">
      {!loaded ? <p className="books-empty">يجري تحميل الكتب…</p> :
        books.length === 0 ? <p className="books-empty">ستظهر الكتب هنا تلقائياً بعد إضافتها ونشرها من لوحة المؤسس.</p> :
        books.map((book) => (
          <article className="book-card" key={book.id}>
            <div className="book-card-top"><span className="content-tag">{book.category}</span><span className="book-pdf-mark">PDF</span></div>
            <h3>{book.title}</h3>
            {book.author && <p className="book-author">تأليف: {book.author}</p>}
            <p className="book-description">{book.description}</p>
            <a className="book-download" href={book.file_url} target="_blank" rel="noopener noreferrer" download>تحميل الكتاب <span>↓</span></a>
          </article>
        ))
      }
    </div>
  );
}
