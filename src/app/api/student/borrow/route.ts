import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';
import Database from '@/lib/database';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || session.user.role !== 'student') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { bookId } = await request.json();

    if (!bookId) {
      return NextResponse.json({ error: 'Book ID is required' }, { status: 400 });
    }

    const db = Database.getInstance();
    const connection = await db.getConnection();

    // Check if book is available
    const [bookResult] = await connection.execute(
      'SELECT availableCopies FROM books WHERE id = ?',
      [bookId]
    );

    if (Array.isArray(bookResult) && bookResult.length === 0) {
      return NextResponse.json({ error: 'Book not found' }, { status: 404 });
    }

    const book = (bookResult as any)[0];
    if (book.availableCopies <= 0) {
      return NextResponse.json({ error: 'Book not available' }, { status: 400 });
    }

    // Check if user already has this book borrowed
    const [existingBorrowing] = await connection.execute(
      'SELECT id FROM borrowings WHERE userId = ? AND bookId = ? AND status = "borrowed"',
      [session.user.id, bookId]
    );

    if (Array.isArray(existingBorrowing) && existingBorrowing.length > 0) {
      return NextResponse.json({ error: 'You have already borrowed this book' }, { status: 400 });
    }

    // Check borrowing limit (e.g., max 5 books)
    const [borrowingCount] = await connection.execute(
      'SELECT COUNT(*) as count FROM borrowings WHERE userId = ? AND status = "borrowed"',
      [session.user.id]
    );

    if (((borrowingCount as any)[0]).count >= 5) {
      return NextResponse.json({ error: 'Borrowing limit reached (5 books maximum)' }, { status: 400 });
    }

    // Calculate due date (14 days from now)
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14);

    // Start transaction
    await connection.beginTransaction();

    try {
      // Create borrowing record
      await connection.execute(
        'INSERT INTO borrowings (userId, bookId, dueDate, status) VALUES (?, ?, ?, "borrowed")',
        [session.user.id, bookId, dueDate.toISOString().split('T')[0]]
      );

      // Update book availability
      await connection.execute(
        'UPDATE books SET availableCopies = availableCopies - 1 WHERE id = ?',
        [bookId]
      );

      await connection.commit();

      return NextResponse.json({ 
        message: 'Book borrowed successfully',
        dueDate: dueDate.toISOString().split('T')[0]
      }, { status: 201 });
    } catch (error) {
      await connection.rollback();
      throw error;
    }
  } catch (error) {
    console.error('Error borrowing book:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}