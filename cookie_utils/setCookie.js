/**
 * @file setCookie - Util para setar cookie HttpOnly na Vercel
 * @description Monta o header Set-Cookie na mão porque o res.cookie do Express não existe na Vercel
 */

/******************************************
 * setCookie
 * ----------------------------------------
 * O QUE FAZ:
 * Cria e envia um cookie pro navegador via header.
 *
 * POR QUE EXISTE:
 * Na Vercel (serverless) não tem res.cookie(), então temos
 * que montar a string do cookie manualmente e mandar no
 * res.setHeader('Set-Cookie', ...)
 *
 * COMO USAR:
 * setCookie(res, 'kumbu_token', token, {
 *   httpOnly: true,  // JS do front NÃO consegue ler (segurança contra XSS)
 *   secure: true,    // Só envia via HTTPS (produção)
 *   sameSite: 'lax', // Protege contra CSRF, mas deixa login funcionar
 *   path: '/',       // Cookie vale pra todo o site
 *   maxAge: 28800    // 8 horas em segundos
 * })
 *
 * PARA LOGOUT:
 * É só chamar com valor vazio e maxAge 0:
 * setCookie(res, 'kumbu_token', '', { maxAge: 0, path: '/' })
 ******************************************/
export function setCookie(res, name, value, options = {}) {
  let cookie = `${name}=${encodeURIComponent(value)}`

  // Max-Age aqui é em SEGUNDOS - 8 * 3600 = 8h está certo
  if (options.maxAge) cookie += `; Max-Age=${options.maxAge}`
  if (options.path) cookie += `; Path=${options.path}`
  if (options.httpOnly) cookie += `; HttpOnly`
  if (options.secure) cookie += `; Secure`
  // Se não vier, mete Lax por defeito
  cookie += `; SameSite=${options.sameSite || 'Lax'}`

  const existing = res.getHeader('Set-Cookie')
  if (existing) {
    const cookies = Array.isArray(existing) ? existing : [existing]
    res.setHeader('Set-Cookie', [...cookies, cookie])
  } else {
    res.setHeader('Set-Cookie', cookie)
  }
  
  if (options.expires) cookie += `; Expires=${options.expires.toUTCString()}`
  
}

/******************************************
 * DICAS FUTURAS - NÃO APAGAR:
 * ----------------------------------------
 * 1. x-forwarded-for: Na Vercel o IP real vem em 
 *    req.headers['x-forwarded-for'], não em req.socket
 *
 * 2. Se o cookie não aparecer no navegador:
 *    Verifica se secure:true só em produção:
 *    secure: process.env.NODE_ENV === 'production'
 *
 * 3. Esse arquivo NÃO pode ter db.query, bcrypt ou 
 *    res.json - ele é só infra de HTTP
 ******************************************/
 export function getIP(req) {
  // CORRIGIDO: forwarded, não forwared
  const forwarded = req.headers['x-forwarded-for']
  if (forwarded) {
    // Pode vir "1.1.1.1, 2.2.2.2" - pega o primeiro
    return forwarded.split(',')[0].trim()
  }
  return req.socket?.remoteAddress || req.ip
}




export function clearCookie(res, name, options = {}) {
  setCookie(res, name, '', { 
    ...options, 
    path: '/', 
    maxAge: 0,
    expires: new Date(0) // Para garantir que apague em browser antigo
  })
}