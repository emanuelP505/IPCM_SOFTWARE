// repositories/authRepository.js
import { db } from '../api/_db.js'

export async function salvarLog(email, ip, sucesso) {
  const { rows } = await db.query(
    `INSERT INTO logs_login (email, ip, sucesso)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [email, ip, sucesso]
  )
  return rows[0]
}

export async function contarResetsRecentes(userId) {
  const dataDe10MinAtras = new Date(Date.now() - 10 * 60 * 1000)

  const { rows } = await db.query(
    `SELECT COUNT(*)::int AS total
     FROM password_resets
     WHERE user_id = $1
       AND created_at > $2`,
    [userId, dataDe10MinAtras]
  )
  return rows[0].total
}

export async function criarResetToken(userId, token, expiresAt) {
  const { rows } = await db.query(
    `INSERT INTO password_resets (user_id, token, expires_at)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [userId, token, expiresAt]
  )
  return rows[0]
}

export async function findResetValido(token) {
  const { rows } = await db.query(
    `SELECT *
     FROM password_resets
     WHERE token = $1
       AND used_at IS NULL
       AND expires_at > NOW()
     ORDER BY created_at DESC
     LIMIT 1`,
    [token]
  )
  return rows[0] || null
}

export async function marcarResetUsado(id) {
  const { rows } = await db.query(
    `UPDATE password_resets
     SET used_at = NOW()
     WHERE id = $1
     RETURNING *`,
    [id]
  )
  return rows[0]
}

export async function updateSenha(userId, hash) {
  const { rows } = await db.query(
    `UPDATE usuarios
     SET senha_hash = $2
     WHERE id = $1
     RETURNING id, email`,
    [userId, hash]
  )
  return rows[0]
}