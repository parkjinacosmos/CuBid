import { db } from './connection.js';

export function initializeDatabase(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password_hash TEXT NOT NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS companies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL UNIQUE,
      name TEXT NOT NULL,
      industry TEXT NOT NULL,
      description TEXT NOT NULL,
      collaboration_field TEXT,
      company_size TEXT,
      location TEXT,
      logo_url TEXT,
      website_url TEXT,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

      FOREIGN KEY (user_id)
        REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS skills (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS company_skills (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      company_id INTEGER NOT NULL,
      skill_id INTEGER NOT NULL,
      type TEXT NOT NULL
        CHECK (type IN ('OFFERED', 'REQUIRED')),

      FOREIGN KEY (company_id)
        REFERENCES companies(id) ON DELETE CASCADE,

      FOREIGN KEY (skill_id)
        REFERENCES skills(id),

      UNIQUE (company_id, skill_id, type)
    );

    CREATE TABLE IF NOT EXISTS collaboration_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sender_id INTEGER NOT NULL,
      receiver_id INTEGER NOT NULL,
      message TEXT,
      status TEXT NOT NULL DEFAULT 'PENDING'
        CHECK (status IN ('PENDING', 'ACCEPTED', 'REJECTED')),
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

      FOREIGN KEY (sender_id)
        REFERENCES companies(id) ON DELETE CASCADE,

      FOREIGN KEY (receiver_id)
        REFERENCES companies(id) ON DELETE CASCADE,

      CHECK (sender_id != receiver_id)
    );

    CREATE INDEX IF NOT EXISTS idx_companies_industry
      ON companies(industry);

    CREATE INDEX IF NOT EXISTS idx_company_skills_skill
      ON company_skills(skill_id, type);

    CREATE INDEX IF NOT EXISTS idx_requests_sender
      ON collaboration_requests(sender_id);

    CREATE INDEX IF NOT EXISTS idx_requests_receiver
      ON collaboration_requests(receiver_id);

    CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_active_request
      ON collaboration_requests(
        MIN(sender_id, receiver_id),
        MAX(sender_id, receiver_id)
      )
      WHERE status IN ('PENDING', 'ACCEPTED');
  `);

  console.log('데이터베이스 초기화 완료');
}