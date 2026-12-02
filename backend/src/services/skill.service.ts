import { db } from '../database/connection.js';
import type { Skill } from '../types/company.js';

export function getSkills(): Skill[] {
  return db.prepare(`
    SELECT id, name
    FROM skills
    ORDER BY id
  `).all() as Skill[];
}