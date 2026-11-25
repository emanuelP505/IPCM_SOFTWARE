import { authServices } from '../services/authServices.js'
import { setCookie, clearCookie, getIP } from '../cookie_utils/setCookie.js' 
import { validarToken, checarRole } from '../api/_auth.js';




const COOKIE_NAME = 'IPCM_token';
const COOKIE_OPTS = {
  httpOnly: true,
  path: '/',
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'Lax',
  maxAge: 8 * 3600
}

export const authControllers =
{
    async login(req,res)
    {
        try{
            const { email, senha } = req.body
            if(!email || !senha){
                return res.status(400).json({erro : 'E-mail e senha obrigatorios'})}
            const ip = getIP(req) 
            
            const { usuario, token } = await authServices.login(email,senha,ip)
             setCookie(res, COOKIE_NAME, token,COOKIE_OPTS)
            return res.status(200).json({ok:true,usuario})
            
        }
        catch(e){
            if(e.message.includes("INEXISTENT_ACCOUNT")){
                return res.status(401).json({erro:"Conta Inexistente"})
            }
            if(e.message.includes("BLOCKED_ACCOUNT")){
                return res.status(401).json({erro :"Conta Bloqueada"})
            }
            if(e.message.includes("ACCOUNT_WITHOUT_PASSWORD")){
                return res.status(401).json({erro:"CONTA SEM SENHA"})
            }
            if(e.message.includes("INVALID_CREDENTIALS")){
                return res.status(401).json({erro:"Credenciais Inválidas"})
            }
            if(e.message.includes("PERMISSION_DENIED")){
                return res.status(403).json({erro:"Seu cargo não tem essa permissão"})
            }
            if(e.message.includes("ACCOUNT_DISABLED")){
                return res.status(401).json({erro:"Conta Desativada"})
            }
            return res.status(401).json({erro:e.message})
        }
    },
    async recuperarSenha(req, res) {
  const { email } = req.body
  try {
    await authServices.recuperarSenha(email)
    return res.status(200).json({ message: 'Se o email existir, enviaremos um link' })
  } catch (e) {
    // Qualquer erro aqui dentro, será respondido de forma igual
    console.error('Erro recuperarSenha:', e.message) // só para ti veres no log
    return res.status(200).json({ message: 'Se o email existir, enviaremos um link' })
  }
}
    ,
    async validarResetToken(req,res){
       try{
           const token = req.query.token || new URL(req.url, `http://${req.headers.host}`).searchParams.get('token');
           if(!token){
               return res.status(200).json({valido:false})
           }
    const valido = await authServices.validarResetToken(token)
           
    return res.status(200).json({valido})
 
       } 
     catch(e){
         console.log(e.message);
         return res.status(200).json({valido:false})
         
     }
    }
    ,

    async logout(req,res)
    {
        clearCookie(res, COOKIE_NAME, COOKIE_OPTS)
        return res.status(200).json({ok:true})
  
    }
}

