import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import Database from '@/lib/database';

export async function POST(request: NextRequest) {
  try {
    const { username, email, password, fullName } = await request.json();

    if (!username || !email || !password || !fullName) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    const db = Database.getInstance();
    const connection = await db.getConnection();

    // Check if user already exists
    const [existingUser] = await connection.execute(
      'SELECT id FROM users WHERE username = ? OR email = ?',
      [username, email]
    );

    if (Array.isArray(existingUser) && existingUser.length > 0) {
      return NextResponse.json(
        { error: 'Username or email already exists' },
        { status: 409 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Insert new user
    const [result] = await connection.execute(
      'INSERT INTO users (username, email, password, fullName, role) VALUES (?, ?, ?, ?, ?)',
      [username, email, hashedPassword, fullName, 'student']
    );

    return NextResponse.json(
      { message: 'User registered successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}