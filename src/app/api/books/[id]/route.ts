import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';
import Database from '@/lib/database';

// GET single book
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const db = Database.getInstance();
    const connection = await db.getConnection();

    const [books] = await connection.execute(
      'SELECT * FROM books WHERE id = ?',
      [params.id]
    );

    if (Array.isArray(books) && books.length === 0) {
      return NextResponse.json({ error: 'Book not found' }, { status: 404 });
    }

    return NextResponse.json((books as any)[0]);
  } catch (error) {
    console.error('Error fetching book:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// PUT update book (Admin only)
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const bookData = await request.json();
    const { title, author, isbn, category, totalCopies, description, publishedYear } = bookData;

    const db = Database.getInstance();
    const connection = await db.getConnection();

    // Check if book exists
    const [existingBook] = await connection.execute(
      'SELECT availableCopies FROM books WHERE id = ?',
      [params.id]
    );

    if (Array.isArray(existingBook) && existingBook.length === 0) {
      return NextResponse.json({ error: 'Book not found' }, { status: 404 });
    }

    // Calculate new available copies based on the difference
    const currentAvailable = ((existingBook as any)[0]).availableCopies;
    const [borrowedResult] = await connection.execute(
      'SELECT COUNT(*) as borrowed FROM borrowings WHERE bookId = ? AND status = "borrowed"',
      [params.id]
    );
    const currentBorrowed = ((borrowedResult as any)[0]).borrowed;
    const newAvailable = Math.max(0, totalCopies - currentBorrowed);

    await connection.execute(
      'UPDATE books SET title = ?, author = ?, isbn = ?, category = ?, totalCopies = ?, availableCopies = ?, description = ?, publishedYear = ? WHERE id = ?',
      [title, author, isbn, category, totalCopies, newAvailable, description, publishedYear, params.id]
    );

    return NextResponse.json({ message: 'Book updated successfully' });
  } catch (error) {
    console.error('Error updating book:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// DELETE book (Admin only)
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = Database.getInstance();
    const connection = await db.getConnection();

    // Check if book has active borrowings
    const [activeBorrowings] = await connection.execute(
      'SELECT COUNT(*) as count FROM borrowings WHERE bookId = ? AND status = "borrowed"',
      [params.id]
    );

    if ((activeBorrowings as any)[0].count > 0) {
      return NextResponse.json({ error: 'Cannot delete book with active borrowings' }, { status: 400 });
    }

    await connection.execute('DELETE FROM books WHERE id = ?', [params.id]);

    return NextResponse.json({ message: 'Book deleted successfully' });
  } catch (error) {
    console.error('Error deleting book:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}