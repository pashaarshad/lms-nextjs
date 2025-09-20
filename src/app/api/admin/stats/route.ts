import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';
import Database from '@/lib/database';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = Database.getInstance();
    const connection = await db.getConnection();

    // Get total books
    const [booksResult] = await connection.execute('SELECT COUNT(*) as count FROM books');
    const totalBooks = ((booksResult as any)[0]).count;

    // Get total users (excluding admin)
    const [usersResult] = await connection.execute('SELECT COUNT(*) as count FROM users WHERE role = "student"');
    const totalUsers = ((usersResult as any)[0]).count;

    // Get active borrowings
    const [borrowingsResult] = await connection.execute('SELECT COUNT(*) as count FROM borrowings WHERE status = "borrowed"');
    const activeBorrowings = ((borrowingsResult as any)[0]).count;

    // Get overdue borrowings
    const [overdueResult] = await connection.execute('SELECT COUNT(*) as count FROM borrowings WHERE status = "borrowed" AND dueDate < CURDATE()');
    const overdueBorrowings = ((overdueResult as any)[0]).count;

    return NextResponse.json({
      totalBooks,
      totalUsers,
      activeBorrowings,
      overdueBorrowings,
    });
  } catch (error) {
    console.error('Error fetching admin stats:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}