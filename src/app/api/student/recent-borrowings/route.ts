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

    const [borrowings] = await connection.execute(`
      SELECT 
        b.id,
        b.borrowDate,
        b.dueDate,
        b.returnDate,
        b.status,
        bk.title,
        bk.author
      FROM borrowings b
      JOIN books bk ON b.bookId = bk.id
      WHERE b.userId = ?
      ORDER BY b.borrowDate DESC
      LIMIT 10
    `, [session.user.id]);

    return NextResponse.json(borrowings);
  } catch (error) {
    console.error('Error fetching recent borrowings:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}