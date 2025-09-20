export interface User {
  id?: number;
  username: string;
  email: string;
  password: string;
  fullName: string;
  role: 'student' | 'admin';
  createdAt?: Date;
  updatedAt?: Date;
}

export interface Book {
  id?: number;
  title: string;
  author: string;
  isbn?: string;
  category?: string;
  totalCopies: number;
  availableCopies: number;
  description?: string;
  publishedYear?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface Borrowing {
  id?: number;
  userId: number;
  bookId: number;
  borrowDate?: Date;
  dueDate: Date;
  returnDate?: Date;
  status: 'borrowed' | 'returned' | 'overdue';
  fineAmount?: number;
}

export interface BorrowingWithDetails extends Borrowing {
  user?: User;
  book?: Book;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  fullName: string;
}