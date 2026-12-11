const mysql = require('mysql2');

const db = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'campus_commute',  // FIXED: campus_commute (with underscore)
  port: process.env.DB_PORT || 3306
});

db.connect((err) => {
  if (err) {
    console.error('⚠️ Database connection failed:', err.message);
    
    // Try without password for local dev
    console.log('🔄 Trying alternative connection...');
    
    const db2 = mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: 'rouf4685', // 
      database: 'campus_commute'  // FIXED HERE TOO
    });
    
    db2.connect((err2) => {
      if (err2) {
        console.error('❌ All connection attempts failed');
        console.log('💡 Please check your MySQL:');
        console.log('1. Is MySQL running? (net start mysql)');
        console.log('2. Try: mysql -u root');
        console.log('3. If you have password, set DB_PASSWORD in .env file');
        module.exports = null;
      } else {
        console.log('✅ Connected to MySQL database (no password)');
        module.exports = db2;
      }
    });
  } else {
    console.log('✅ Connected to MySQL database');
    module.exports = db;
  }
});

module.exports = db;