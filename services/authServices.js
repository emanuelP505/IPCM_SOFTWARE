import bcrypt from 'bcryptjs' 
import crypto from 'crypto'
import { Resend } from 'resend'
import { criarToken } from '../api/_auth.js'
import * as authRepository from '../repositories/authRepository.js'
import * as userRepository from '../repositories/userRepositories.js'
import * as empresaRepository from '../repositories/empresaRepositories.js'

//CONSTANTES GLOBAIS
const resend = new Resend(process.env.RESEND_API_KEY);
const MAX_TENTATIVAS = 5
const TEMPO_BLOQUEIO_MIN = 15



export const authServices={
    async login(email,senha,ip) {
    
    // 1. BUSCAR USUARIO
    const usuario = await userRepository.findByEmail(email);
    if(!usuario) {
      await authRepository.salvarLog(email, ip, false);
      throw new Error('INEXISTENT_ACCOUNT')
   }

    // 2. VERIFICAR BLOQUEIO
    if(usuario.bloqueado_ate && new Date() < new Date(usuario.bloqueado_ate)) {
      const minutos = Math.ceil((new Date(usuario.bloqueado_ate) - new Date()) / 1000 / 60);
      throw new Error(`ACCOUNT_BLOCKED:${minutos}`)
    }

    // 3. COMPARAR SENHA
    const hashSalvo = usuario.senha_hash;
    if (!hashSalvo)  throw new Error('ACCOUNT_WITHOUT_PASSWORD')
     
        const senhaCorreta = await bcrypt.compare(senha, hashSalvo);
    
    if(!senhaCorreta) {
      // ERROU: aumenta tentativas
      const novasTentativas = (usuario.tentativas_login || 0)+1
      await userRepository.setTentativas(usuario.id,novasTentativas)
      let bloqueado_ate = null;

      if(novasTentativas >= MAX_TENTATIVAS) {
  bloqueado_ate = new Date(Date.now() + TEMPO_BLOQUEIO_MIN * 60 * 1000);
  await authRepository.blockUser(usuario.id, bloqueado_ate)
}
      
      await authRepository.salvarLog(email, ip, false);
      
     throw new Error('INVALID_CREDENTIALS')
    }

    // 4. ACERTOU: zera tentativas
    await authRepository.resetAttempts(usuario.id)
    await authRepository.salvarLog(email, ip, true);

    // 5. VALIDAR REGRAS
 
const perfis_permitidos = ['direcao','aluno','empresa'];

      
if(usuario.empresa_id && usuario.role === 'empresa') {
  const empresa = await empresaRepository.findEmpresaAtivaById(usuario.empresa_id);
  if(!empresa) throw new Error('EMPRESA_BLOQUEADA')
}

    // 6. CRIAR TOKEN JWT
    const token = await criarToken(usuario)

    
    return {
      ok: true,
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        role: usuario.role,
        empresa_id: usuario.empresa_id,
       },token
    }

  }
  
,
// POST /api/auth/recuperar-senha
 async recuperarSenha(email) {
  if (!email) throw new Error('E-MAIL OBRIGATORIO')

  const usuario = await userRepository.findByEmail(email)

  // 1. Se não existe, retorna true e sai.
  if (!usuario) return true

  const tentativas = await authRepository.contarResetsRecentes(usuario.id)
  
  // 2. Se já pediu muito, retorna true também. Não lança erro para fora.
  // Só faz log interno para tu saberes, o utilizador não vê.
  if (tentativas >= 3) {
    console.log(`Rate limit reset senha para user ${usuario.id}`)
    return true
  }

  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // Mudei para 1h

  await authRepository.criarResetToken(usuario.id, token, expiresAt)
  const resetLink = `${process.env.FRONTEND_URL}/resetar-senha?token=${token}`;
  atry{
    await resend.emails.send({
    from: 'KUMBU <onboarding@resend.dev>',
    to: email,
    subject: 'Solicitação de redefinição de senha',
    html: `
      <p>Prezado(a) ${usuario.nome},</p>
      <p>Recebemos uma solicitação para redefinir a senha da sua conta no sistema IPCM.</p>
      <p>Para continuar, utilize o link abaixo. Ele é válido por 1 hora:</p>
      <p><a href="${resetLink}">Redefinir minha senha</a></p>
      <p>Caso não tenha solicitado, por favor ignore este e-mail.</p>
    `
  });

  }
   catch(err){
     await authRepository.marcarResetUsado(reset.id)
throw new Error('FALHA_ENVIAR_EMAIL')
   }
  // 3. Se correu tudo, retorna true igual
  return true
}
,
// GET /api/auth/resetar-senha?token=xxx e POST /api/auth/resetar-senha
 async  validarResetToken(token) {
   if(!token)return false

   const reset = await authRepository.findResetValido(token)
   return !!reset
  }

  ,  async resetarSenha(token,novaSenha){
        if(!token || !novaSenha)throw new Error('DADOS INCOMPLETOS') 

    if(novaSenha.length < 8)throw new Error('Senha precisa ter no minimo 8 caracteres')
    const reset = await authRepository.findResetValido(token)
    if(!reset)throw new Error('Token inválido ou expirado')
    const hash = await bcrypt.hash(novaSenha, 10);
    await authRepository.updateSenha(reset.user_id,hash)

    await authRepository.marcarResetUsado(reset.id)
    return true
  } 

}
