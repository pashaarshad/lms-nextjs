import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import Database from '@/lib/database';
import { JWT } from 'next-auth/jwt';
import { Session } from 'next-auth';

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        username: { label: 'Username', type: 'text' },
        password: { label: 'Password', type: 'password' }
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) {
          return null;
        }

        try {
          const db = Database.getInstance();
          const connection = await db.getConnection();
          
          const [rows] = await connection.execute(
            'SELECT * FROM users WHERE username = ?',
            [credentials.username]
          );

          if (Array.isArray(rows) && rows.length > 0) {
            const user = rows[0] as any;
            const passwordMatch = await bcrypt.compare(credentials.password, user.password);

            if (passwordMatch) {
              return {
                id: user.id.toString(),
                username: user.username,
                email: user.email,
                name: user.fullName,
                role: user.role,
              };
            }
          }

          return null;
        } catch (error) {
          console.error('Auth error:', error);
          return null;
        }
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }: { token: JWT; user?: any }) {
      if (user) {
        token.role = user.role;
        token.username = user.username;
      }
      return token;
    },
    async session({ session, token }: { session: Session; token: JWT }) {
      if (token && session.user) {
        session.user.id = token.sub!;
        session.user.role = token.role;
        session.user.username = token.username;
      }
      return session;
    }
  },
  pages: {
    signIn: '/login',
  },
  session: {
    strategy: 'jwt' as const,
  },
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };