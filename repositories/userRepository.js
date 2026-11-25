import { db } from '../api/_db.js' // 

export async function findByEmail(email)
{
    const { rows } = await db.query('SELECT * FROM usuarios WHERE email=$1',[email])
    if(rows.length===0)
    {
        return null
    }
    return rows[0]
}
export async function setTentativas(id, tentativasAtuais)
{
   return await db.query('UPDATE usuarios SET tentativas_login = $1 WHERE id= $2',[tentativasAtuais,id])
}