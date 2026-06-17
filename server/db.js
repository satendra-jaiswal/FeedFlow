const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, 'feedflow.db');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening FeedFlow database:', err);
  } else {
    console.log('Connected to SQLite database at:', dbPath);
    initDatabase();
  }
});

function initDatabase() {
  db.serialize(() => {
    // 1. Users table
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE,
        email TEXT,
        ig_username TEXT,
        ig_password TEXT,
        ig_status TEXT DEFAULT 'Disconnected', -- 'Connected', 'Disconnected', 'Sync in Progress', 'Failed'
        automation_active INTEGER DEFAULT 0, -- 0 = Paused, 1 = Active
        speed_preset TEXT DEFAULT 'Normal', -- 'Slow', 'Normal', 'Rapid'
        last_sync DATETIME,
        personalization_score INTEGER DEFAULT 50, -- Starting personalization level (out of 100)
        mode TEXT DEFAULT 'Simulation', -- 'Simulation' or 'Real'
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 2. Preferences table
    db.run(`
      CREATE TABLE IF NOT EXISTS preferences (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        topic TEXT NOT NULL,
        type TEXT NOT NULL, -- 'boost' or 'reduce'
        weight REAL DEFAULT 1.0,
        FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    // 3. Activity Logs table
    db.run(`
      CREATE TABLE IF NOT EXISTS logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        action_type TEXT NOT NULL, -- 'like', 'skip', 'hide', 'scroll', 'comment', 'report'
        topic TEXT,
        ig_post_id TEXT,
        details TEXT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    // 4. Analytics table
    db.run(`
      CREATE TABLE IF NOT EXISTS analytics (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        date TEXT NOT NULL, -- YYYY-MM-DD
        relevance_score INTEGER DEFAULT 50,
        actions_count INTEGER DEFAULT 0,
        FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    // Insert a default user if empty to simplify local usage
    db.get("SELECT COUNT(*) as count FROM users", (err, row) => {
      if (row && row.count === 0) {
        db.run(`
          INSERT INTO users (username, email, ig_username, ig_status, automation_active, speed_preset, personalization_score, mode)
          VALUES ('user', 'user@feedflow.ai', 'feedflow_tester', 'Disconnected', 0, 'Normal', 50, 'Simulation')
        `, function(err) {
          if (err) {
            console.error('Error inserting default user:', err);
            return;
          }
          const defaultUserId = this.lastID;
          console.log(`Default user created with ID: ${defaultUserId}`);

          // Insert default boost preferences
          const boosts = ['Technology', 'Artificial Intelligence', 'Startups', 'Fitness', 'Travel'];
          const reduces = ['Gaming', 'Gossip', 'Politics', 'Memes', 'Ads'];

          const stmt = db.prepare("INSERT INTO preferences (user_id, topic, type, weight) VALUES (?, ?, ?, ?)");
          boosts.forEach(topic => stmt.run(defaultUserId, topic, 'boost', 1.0));
          reduces.forEach(topic => stmt.run(defaultUserId, topic, 'reduce', 1.0));
          stmt.finalize();
          console.log("Default content preferences initialized.");
          
          // Seed initial analytics history (past 7 days) for beautiful charts
          const seedStmt = db.prepare("INSERT INTO analytics (user_id, date, relevance_score, actions_count) VALUES (?, ?, ?, ?)");
          const today = new Date();
          for (let i = 6; i >= 0; i--) {
            const d = new Date(today);
            d.setDate(today.getDate() - i);
            const dateStr = d.toISOString().split('T')[0];
            // gradual progress
            const score = 50 + (6 - i) * 6 + Math.floor(Math.random() * 5); 
            const actions = Math.floor(Math.random() * 15) + 5;
            seedStmt.run(defaultUserId, dateStr, Math.min(score, 98), actions);
          }
          seedStmt.finalize();
          console.log("Seeded initial personalization trend data.");
        });
      }
    });

    console.log("FeedFlow database tables initialized successfully.");
  });
}

const dbUtils = {
  run: (sql, params = []) => {
    return new Promise((resolve, reject) => {
      db.run(sql, params, function (err) {
        if (err) reject(err);
        else resolve({ id: this.lastID, changes: this.changes });
      });
    });
  },
  get: (sql, params = []) => {
    return new Promise((resolve, reject) => {
      db.get(sql, params, (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  },
  all: (sql, params = []) => {
    return new Promise((resolve, reject) => {
      db.all(sql, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }
};

module.exports = { db, dbUtils };
