const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Promisify sqlite3 methods to mimic mysql2/promise API
const createPool = () => {
  const db = new sqlite3.Database(path.join(__dirname, 'sqlite.db'));
  
  return {
    execute: (query, params = []) => {
      // Replace ? with standard params if needed, or sqlite3 supports it directly.
      // sqlite3 execute for INSERT, UPDATE, DELETE uses run, SELECT uses all
      // We need to return an array where first element is the rows or result
      return new Promise((resolve, reject) => {
        const isSelect = query.trim().toUpperCase().startsWith('SELECT');
        
        // Convert ? placeholders to $1, $2 or just keep as array index based on what sqlite3 needs
        if (isSelect) {
          db.all(query, params, function(err, rows) {
            if (err) return reject(err);
            resolve([rows]);
          });
        } else {
          db.run(query, params, function(err) {
            if (err) return reject(err);
            resolve([{ insertId: this.lastID, affectedRows: this.changes }]);
          });
        }
      });
    },
    end: () => {
       db.close();
    }
  };
};

module.exports = createPool();
