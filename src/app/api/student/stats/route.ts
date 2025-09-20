import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';
import Database from '@/lib/database';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || session.user.role !== 'student') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = Database.getInstance();
    const connection = await db.getConnection();

    // Get current user's borrowings
    const [borrowedResult] = await connection.execute(
      'SELECT COUNT(*) as count FROM borrowings WHERE userId = ? AND status = "borrowed"',
      [session.user.id]
    );
    const borrowedBooks = ((borrowedResult as any)[0]).count;

    // Get overdue books
    const [overdueResult] = await connection.execute(
      'SELECT COUNT(*) as count FROM borrowings WHERE userId = ? AND status = "borrowed" AND dueDate < CURDATE()',
      [session.user.id]
    );
    const overdueBooks = ((overdueResult as any)[0]).count;

    // Get returned books
    const [returnedResult] = await connection.execute(
      'SELECT COUNT(*) as count FROM borrowings WHERE userId = ? AND status = "returned"',
      [session.user.id]
    );
    const returnedBooks = ((returnedResult as any)[0]).count;

    // Get available books (total available books in library)
    const [availableResult] = await connection.execute(
      'SELECT SUM(availableCopies) as count FROM books WHERE availableCopies > 0'
    );
    const availableBooks = ((availableResult as any)[0]).count || 0;

    return NextResponse.json({
      borrowedBooks,
      overdueBooks,
      returnedBooks,
      availableBooks,
    });
  } catch (error) {
    console.error('Error fetching student stats:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}