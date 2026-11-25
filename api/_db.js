

// /api/_db.js
import { Pool } from 'pg'

const pool = new Pool({
  connectionString: process.env.DATABASE_URL, // você coloca isso nas Vars da Vercel
  ssl: { rejectUnauthorized: false } // pra Supabase
})

export const db = {
  query: (text, params) => pool.query(text, params)
}