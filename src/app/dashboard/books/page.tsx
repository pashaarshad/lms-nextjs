'use client';

import { useState, useEffect } from 'react';
import StudentLayout from '@/components/StudentLayout';
import { 
  Search, 
  Filter, 
  BookOpen,
  Plus,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

interface Book {
  id: number;
  title: string;
  author: string;
  isbn?: string;
  category?: string;
  totalCopies: number;
  availableCopies: number;
  description?: string;
  publishedYear?: number;
}

export default function BrowseBooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [borrowingBook, setBorrowingBook] = useState<number | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const categories = [
    'Computer Science', 
    'Programming', 
    'Web Development', 
    'Database', 
    'Software Engineering',
    'Data Structures',
    'Operating Systems',
    'Networking',
    'Cybersecurity',
    'Machine Learning',
    'Artificial Intelligence',
    'Mathematics',
    'Statistics',
    'Computer Graphics',
    'Blockchain',
    'Cloud Computing'
  ];

  useEffect(() => {
    fetchBooks();
  }, [searchTerm, selectedCategory]);

  const fetchBooks = async () => {
    try {
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (selectedCategory) params.append('category', selectedCategory);
      
      const response = await fetch(`/api/books?${params}`);
      if (response.ok) {
        const data = await response.json();
        setBooks(data.books);
      }
    } catch (error) {
      console.error('Error fetching books:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBorrowBook = async (bookId: number) => {
    setBorrowingBook(bookId);
    try {
      const response = await fetch('/api/student/borrow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookId }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage({ type: 'success', text: 'Book borrowed successfully!' });
        fetchBooks(); // Refresh the list
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to borrow book' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'An error occurred while borrowing the book' });
    } finally {
      setBorrowingBook(null);
      setTimeout(() => setMessage(null), 5000);
    }
  };

  return (
    <StudentLayout activeTab="books">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Browse Books</h1>
          <p className="text-gray-600">Discover and borrow books from our collection</p>
        </div>

        {/* Message */}
        {message && (
          <div className={`p-4 rounded-lg flex items-center space-x-2 ${
            message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
          }`}>
            {message.type === 'success' ? (
              <CheckCircle className="w-5 h-5" />
            ) : (
              <AlertCircle className="w-5 h-5" />
            )}
            <span>{message.text}</span>
          </div>
        )}

        {/* Filters */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search books by title, author, or ISBN..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            <div className="sm:w-48">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Categories</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Books Grid */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : books.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-gray-500">
              <BookOpen className="w-12 h-12 mb-4" />
              <p>No books found</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {books.map((book) => (
                <div key={book.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow duration-200">
                  <div className="flex flex-col h-full">
                    <div className="flex-1">
                      <h3 className="font-bold text-lg text-gray-900 mb-2">{book.title}</h3>
                      <p className="text-gray-600 mb-2">by {book.author}</p>
                      
                      {book.category && (
                        <span className="inline-block px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full mb-3">
                          {book.category}
                        </span>
                      )}

                      {book.description && (
                        <p className="text-sm text-gray-600 mb-4 line-clamp-3">
                          {book.description}
                        </p>
                      )}

                      <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                        {book.publishedYear && (
                          <span>Published: {book.publishedYear}</span>
                        )}
                        {book.isbn && (
                          <span>ISBN: {book.isbn}</span>
                        )}
                      </div>
                    </div>

                    <div className="border-t pt-4">
                      <div className="flex items-center justify-between mb-3">
                        <span className={`text-sm font-medium ${
                          book.availableCopies > 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {book.availableCopies > 0 
                            ? `${book.availableCopies} available`
                            : 'Not available'
                          }
                        </span>
                        <span className="text-xs text-gray-500">
                          {book.totalCopies} total copies
                        </span>
                      </div>

                      <button
                        onClick={() => handleBorrowBook(book.id)}
                        disabled={book.availableCopies === 0 || borrowingBook === book.id}
                        className={`w-full py-2 px-4 rounded-lg font-medium transition-colors duration-200 flex items-center justify-center ${
                          book.availableCopies > 0
                            ? 'bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50'
                            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        }`}
                      >
                        {borrowingBook === book.id ? (
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                        ) : (
                          <Plus className="w-4 h-4 mr-2" />
                        )}
                        {book.availableCopies > 0 ? 'Borrow Book' : 'Unavailable'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </StudentLayout>
  );
}