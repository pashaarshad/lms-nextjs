import { NextRequest, NextResponse } from 'next/server';
import Database from '@/lib/database';

export async function GET() {
  try {
    const db = Database.getInstance();
    const connection = await db.getConnection();
    
    // Test the connection by running a simple query
    const [result] = await connection.execute('SELECT 1 as test');
    
    return NextResponse.json({ 
      status: 'success', 
      message: 'Database connected successfully',
      test: result
    });
  } catch (error) {
    console.error('Database test error:', error);
    return NextResponse.json({ 
      status: 'error', 
      message: 'Database connection failed',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}