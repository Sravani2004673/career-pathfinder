import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

async function viewUsers() {
  const db = await open({
    filename: './career_pathfinder.db',
    driver: sqlite3.Database,
  });

  try {
    const users = await db.all('SELECT id, name, email, education_level, related_course, created_at FROM users');
    console.log('\n=== USERS TABLE ===');
    console.table(users);
    
    const reports = await db.all('SELECT id, user_id, top_career, match_score, created_at FROM reports');
    console.log('\n=== REPORTS TABLE ===');
    console.table(reports);
  } catch (error) {
    console.error('Error querying database:', error);
  } finally {
    await db.close();
  }
}

viewUsers();
