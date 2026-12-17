const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/books';

export const api = {
  // GET /api/books or /api/books?status=...
  async getBooks(status = null) {
    const url = status && status !== 'All' 
      ? `${BASE_URL}?status=${encodeURIComponent(status)}`
      : BASE_URL;
    const res = await fetch(url);
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Failed to fetch books' }));
      throw new Error(err.error || 'Failed to fetch books');
    }
    return res.json();
  },

  // GET /api/books/:id
  async getBook(id) {
    const res = await fetch(`${BASE_URL}/${id}`);
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Book not found' }));
      throw new Error(err.error || 'Book not found');
    }
    return res.json();
  },

  // POST /api/books
  async createBook(bookData) {
    const res = await fetch(BASE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bookData)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Failed to save book' }));
      throw new Error(err.error || 'Failed to save book');
    }
    return res.json();
  },

  // PATCH /api/books/:id
  async updateBook(id, partialData) {
    const res = await fetch(`${BASE_URL}/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(partialData)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Failed to update book' }));
      throw new Error(err.error || 'Failed to update book');
    }
    return res.json();
  },

  // DELETE /api/books/:id
  async deleteBook(id) {
    const res = await fetch(`${BASE_URL}/${id}`, {
      method: 'DELETE'
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Failed to delete book' }));
      throw new Error(err.error || 'Failed to delete book');
    }
    return res.json();
  }
};
