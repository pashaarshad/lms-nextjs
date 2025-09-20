'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import StudentLayout from '@/components/StudentLayout';
import { BookOpen, Clock, CheckCircle, AlertCircle, Search } from 'lucide-react';

interface DashboardStats {
  borrowedBooks: number;
  overdueBooks: number;
  returnedBooks: number;
  availableBooks: number;
}

interface RecentBook {
  id: number;
  title: string;
  author: string;
  borrowDate: string;
  dueDate: string;
  status: string;
}

export default function StudentDashboard() {
  const { data: session } = useSession();
  const [stats, setStats] = useState<DashboardStats>({
    borrowedBooks: 0,
    overdueBooks: 0,
    returnedBooks: 0,
    availableBooks: 0,
  });
  const [recentBooks, setRecentBooks] = useState<RecentBook[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (session) {
      fetchDashboardData();
    }
  }, [session]);

  const fetchDashboardData = async () => {
    try {
      // Fetch user stats
      const statsResponse = await fetch('/api/student/stats');
      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        setStats(statsData);
      }

      // Fetch recent borrowings
      const recentResponse = await fetch('/api/student/recent-borrowings');
      if (recentResponse.ok) {
        const recentData = await recentResponse.json();
        setRecentBooks(recentData);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Currently Borrowed',
      value: stats.borrowedBooks,
      icon: BookOpen,
      color: 'bg-blue-500',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-700',
    },
    {
      title: 'Overdue Books',
      value: stats.overdueBooks,
      icon: AlertCircle,
      color: 'bg-red-500',
      bgColor: 'bg-red-50',
      textColor: 'text-red-700',
    },
    {
      title: 'Books Returned',
      value: stats.returnedBooks,
      icon: CheckCircle,
      color: 'bg-green-500',
      bgColor: 'bg-green-50',
      textColor: 'text-green-700',
    },
    {
      title: 'Available Books',
      value: stats.availableBooks,
      icon: Search,
      color: 'bg-purple-500',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-700',
    },
  ];

  if (isLoading) {
    return (
      <StudentLayout activeTab="dashboard">
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout activeTab="dashboard">
      <div className="space-y-6">
        {/* Welcome Message */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-6 text-white">
          <h1 className="text-2xl font-bold mb-2">
            Welcome back, {session?.user.name}!
          </h1>
          <p className="text-blue-100">
            Ready to explore some great books today?
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((card) => (
            <div
              key={card.title}
              className={`${card.bgColor} rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-shadow duration-200`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{card.title}</p>
                  <p className={`text-3xl font-bold ${card.textColor} mt-2`}>
                    {card.value.toLocaleString()}
                  </p>
                </div>
                <div className={`${card.color} rounded-lg p-3`}>
                  <card.icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <a
              href="/dashboard/books"
              className="flex items-center p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors duration-200 group"
            >
              <Search className="w-8 h-8 text-blue-600 mr-4" />
              <div>
                <h3 className="font-semibold text-gray-900 group-hover:text-blue-600">
                  Browse Books
                </h3>
                <p className="text-sm text-gray-600">Find your next great read</p>
              </div>
            </a>

            <a
              href="/dashboard/my-books"
              className="flex items-center p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors duration-200 group"
            >
              <BookOpen className="w-8 h-8 text-green-600 mr-4" />
              <div>
                <h3 className="font-semibold text-gray-900 group-hover:text-green-600">
                  My Books
                </h3>
                <p className="text-sm text-gray-600">View borrowed books</p>
              </div>
            </a>

            <a
              href="/dashboard/history"
              className="flex items-center p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors duration-200 group"
            >
              <Clock className="w-8 h-8 text-purple-600 mr-4" />
              <div>
                <h3 className="font-semibold text-gray-900 group-hover:text-purple-600">
                  History
                </h3>
                <p className="text-sm text-gray-600">View borrowing history</p>
              </div>
            </a>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Recent Activity</h2>
          {recentBooks.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <BookOpen className="w-12 h-12 mx-auto mb-4 text-gray-400" />
              <p>No recent activity</p>
              <p className="text-sm">Start by browsing our book collection!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {recentBooks.slice(0, 5).map((book) => (
                <div key={book.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <div className={`w-3 h-3 rounded-full mr-4 ${
                      book.status === 'borrowed' ? 'bg-blue-500' :
                      book.status === 'overdue' ? 'bg-red-500' : 'bg-green-500'
                    }`} />
                    <div>
                      <h3 className="font-semibold text-gray-900">{book.title}</h3>
                      <p className="text-sm text-gray-600">by {book.author}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900 capitalize">{book.status}</p>
                    <p className="text-xs text-gray-500">
                      Due: {new Date(book.dueDate).toLocaleDateString()}
                    </p>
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