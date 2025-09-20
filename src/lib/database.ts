import mysql from 'mysql2/promise';

export interface DatabaseConnection {
  connection: mysql.Connection;
}

class Database {
  private static instance: Database;
  private connection: mysql.Connection | null = null;

  private constructor() {}

  public static getInstance(): Database {
    if (!Database.instance) {
      Database.instance = new Database();
    }
    return Database.instance;
  }

  public async connect(): Promise<mysql.Connection> {
    if (this.connection) {
      return this.connection;
    }

    try {
      this.connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || 'root',
        database: process.env.DB_NAME || 'lms_nextjs',
        port: parseInt(process.env.DB_PORT || '3306'),
      });

      console.log('Connected to MySQL database');
      await this.initializeTables();
      return this.connection;
    } catch (error) {
      console.error('Error connecting to database:', error);
      throw error;
    }
  }

  private async initializeTables(): Promise<void> {
    if (!this.connection) return;

    try {
      // Create users table
      await this.connection.execute(`
        CREATE TABLE IF NOT EXISTS users (
          id INT AUTO_INCREMENT PRIMARY KEY,
          username VARCHAR(50) UNIQUE NOT NULL,
          email VARCHAR(100) UNIQUE NOT NULL,
          password VARCHAR(255) NOT NULL,
          fullName VARCHAR(100) NOT NULL,
          role ENUM('student', 'admin') DEFAULT 'student',
          createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )
      `);

      // Create books table
      await this.connection.execute(`
        CREATE TABLE IF NOT EXISTS books (
          id INT AUTO_INCREMENT PRIMARY KEY,
          title VARCHAR(200) NOT NULL,
          author VARCHAR(100) NOT NULL,
          isbn VARCHAR(20) UNIQUE,
          category VARCHAR(50),
          totalCopies INT DEFAULT 1,
          availableCopies INT DEFAULT 1,
          description TEXT,
          publishedYear INT,
          createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )
      `);

      // Create borrowings table
      await this.connection.execute(`
        CREATE TABLE IF NOT EXISTS borrowings (
          id INT AUTO_INCREMENT PRIMARY KEY,
          userId INT NOT NULL,
          bookId INT NOT NULL,
          borrowDate TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          dueDate DATE NOT NULL,
          returnDate TIMESTAMP NULL,
          status ENUM('borrowed', 'returned', 'overdue') DEFAULT 'borrowed',
          fineAmount DECIMAL(10,2) DEFAULT 0.00,
          FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
          FOREIGN KEY (bookId) REFERENCES books(id) ON DELETE CASCADE
        )
      `);

      // Insert default admin user if not exists
      const [adminExists] = await this.connection.execute(
        'SELECT id FROM users WHERE username = ? AND role = ?',
        ['admin', 'admin']
      );

      if (Array.isArray(adminExists) && adminExists.length === 0) {
        const bcrypt = require('bcryptjs');
        const hashedPassword = await bcrypt.hash('admin123', 12);
        
        await this.connection.execute(
          'INSERT INTO users (username, email, password, fullName, role) VALUES (?, ?, ?, ?, ?)',
          ['admin', 'admin@lms.com', hashedPassword, 'System Administrator', 'admin']
        );
        console.log('Default admin user created');
      }

      // Insert some sample books if table is empty
      const [booksCount] = await this.connection.execute('SELECT COUNT(*) as count FROM books');
      if (Array.isArray(booksCount) && booksCount[0] && (booksCount[0] as any).count === 0) {
        const sampleBooks = [
          // Computer Science Books
          ['Introduction to Algorithms', 'Thomas H. Cormen', '9780262046305', 'Computer Science', 4, 4, 'Comprehensive introduction to algorithms and data structures', 2009],
          ['Clean Code', 'Robert C. Martin', '9780132350884', 'Programming', 5, 5, 'A handbook of agile software craftsmanship', 2008],
          ['Design Patterns', 'Gang of Four', '9780201633610', 'Software Engineering', 3, 3, 'Elements of reusable object-oriented software', 1994],
          ['Computer Networks', 'Andrew S. Tanenbaum', '9780132126953', 'Networking', 4, 4, 'A systems approach to computer networking', 2010],
          ['Operating System Concepts', 'Abraham Silberschatz', '9781118063330', 'Operating Systems', 3, 3, 'Comprehensive guide to operating systems', 2012],
          
          // Programming Languages
          ['JavaScript: The Good Parts', 'Douglas Crockford', '9780596517748', 'Programming', 5, 5, 'Essential guide to JavaScript programming', 2008],
          ['Python Crash Course', 'Eric Matthes', '9781593276034', 'Programming', 6, 6, 'A hands-on, project-based introduction to programming', 2015],
          ['Java: The Complete Reference', 'Herbert Schildt', '9781259589331', 'Programming', 4, 4, 'Comprehensive Java programming guide', 2017],
          ['C++ Programming Language', 'Bjarne Stroustrup', '9780321563842', 'Programming', 3, 3, 'The definitive guide to C++ by its creator', 2013],
          ['Head First Design Patterns', 'Eric Freeman', '9780596007126', 'Software Engineering', 4, 4, 'A brain-friendly guide to design patterns', 2004],
          
          // Database and Web Development
          ['Database System Concepts', 'Henry F. Korth', '9780073523323', 'Database', 3, 3, 'Comprehensive database management systems guide', 2019],
          ['Learning React', 'Alex Banks', '9781491954621', 'Web Development', 5, 5, 'Modern patterns for developing React apps', 2020],
          ['Node.js Design Patterns', 'Mario Casciaro', '9781785885587', 'Web Development', 3, 3, 'Design and implement production-grade Node.js applications', 2020],
          ['MongoDB: The Definitive Guide', 'Kristina Chodorow', '9781449344689', 'Database', 4, 4, 'Powerful and scalable data storage', 2013],
          ['RESTful Web APIs', 'Leonard Richardson', '9781449358068', 'Web Development', 3, 3, 'Services for a changing world', 2013],
          
          // BCA Specific Books
          ['Fundamentals of Computer Science', 'Ellis Horowitz', '9788173716058', 'Computer Science', 5, 5, 'Core concepts for BCA students', 2018],
          ['Data Structures and Algorithms in C++', 'Michael T. Goodrich', '9780470383278', 'Data Structures', 4, 4, 'Essential for BCA curriculum', 2011],
          ['Computer Graphics: Principles and Practice', 'John F. Hughes', '9780321399526', 'Computer Graphics', 2, 2, 'Comprehensive guide to computer graphics', 2013],
          ['Software Engineering: A Practitioner\'s Approach', 'Roger S. Pressman', '9780078022128', 'Software Engineering', 3, 3, 'Industry-standard software engineering practices', 2014],
          ['Web Technologies: HTML, CSS, JavaScript, PHP, Java, JSP', 'Uttam K. Roy', '9780198088042', 'Web Development', 4, 4, 'Complete web development for BCA students', 2020],
          
          // Mathematics and Logic
          ['Discrete Mathematics and Its Applications', 'Kenneth H. Rosen', '9780073383095', 'Mathematics', 3, 3, 'Essential discrete math for computer science', 2018],
          ['Mathematical Logic for Computer Science', 'Mordechai Ben-Ari', '9781447142072', 'Mathematics', 2, 2, 'Logic foundations for computing', 2012],
          ['Statistics for Computer Scientists', 'David J. Hand', '9781466504394', 'Statistics', 3, 3, 'Statistical methods in computer science', 2014],
          
          // Emerging Technologies
          ['Machine Learning Yearning', 'Andrew Ng', '9780999579404', 'Machine Learning', 4, 4, 'Technical strategy for AI engineers', 2018],
          ['Artificial Intelligence: A Modern Approach', 'Stuart Russell', '9780134610993', 'Artificial Intelligence', 3, 3, 'Comprehensive AI textbook', 2020],
          ['Blockchain Basics', 'Daniel Drescher', '9781484226032', 'Blockchain', 2, 2, 'A non-technical introduction in 25 steps', 2017],
          ['Cloud Computing: Concepts, Technology & Architecture', 'Thomas Erl', '9780133387520', 'Cloud Computing', 3, 3, 'Comprehensive guide to cloud technologies', 2013],
          
          // System Administration and Security
          ['Linux Command Line and Shell Scripting Bible', 'Richard Blum', '9781118983843', 'Operating Systems', 4, 4, 'Complete guide to Linux administration', 2015],
          ['Computer Security: Principles and Practice', 'William Stallings', '9780133773927', 'Cybersecurity', 3, 3, 'Comprehensive computer security guide', 2017],
          ['Network Security Essentials', 'William Stallings', '9780134527338', 'Cybersecurity', 3, 3, 'Applications and standards for network security', 2016]
        ];

        for (const book of sampleBooks) {
          await this.connection.execute(
            'INSERT INTO books (title, author, isbn, category, totalCopies, availableCopies, description, publishedYear) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            book
          );
        }
        console.log('Sample books inserted');
      }

      console.log('Database tables initialized successfully');
    } catch (error) {
      console.error('Error initializing tables:', error);
      throw error;
    }
  }

  public async getConnection(): Promise<mysql.Connection> {
    if (!this.connection) {
      await this.connect();
    }
    return this.connection!;
  }

  public async disconnect(): Promise<void> {
    if (this.connection) {
      await this.connection.end();
      this.connection = null;
      console.log('Disconnected from MySQL database');
    }
  }
}

export default Database;