import * as jose from 'jose'
const SECRET = new TextEncoder().encode(process.env.JWT_SECRET)

export async function criarTokenSeguro(usuario){
    return await new jose.SignJWT({
        sub:String(usuario.id),
        role: usuario.role
    })
    .setProtectedHeader({ alg : 'HS256'})
    .setIssuedAt()
    .setExpirationTime('8h')
    .setJti(crypto.randomUUID())
    .sign(SECRET)
}

export async function verificarTokenSeguro(token)
{
    try{
        const { payload } = await jose.jwtVerify(token,SECRET,{clockTolerance : '5s'});
        return { valido :true, payload}
    }catch(error){
        return {
            valido: false,
            motivo : error.code
        };
    }
}

export async function criarRefreshToken(usuarioId)
{
    return await new jose.SignJWT({
        sub : String(usuarioId),
        type : 'refresh'
    }).setProtectedHeader({ alg : 'HS256'})
    .setIssuedAt()
    .setExpirationTime('7d')
    .setJti(crypto.randomUUID())
    .sign(SECRET)

}

export async function validarToken(req) {
  let payload = null;

   const cookie = req.headers.cookie?.split('; ').find(c => c.startsWith(`${COOKIE_NAME}=`));
  if (cookie) {
    const token = cookie.split('=')[1];
    try {
      const { payload: p } = await jose.jwtVerify(token, SECRET);
      payload = p;
    } catch (e) {
      console.log("Token do cookie inválido")
    }
  }

  if(!payload) {
    const userHeader = req.headers['x-user'];
    if(userHeader) {
      try {
        payload = JSON.parse(userHeader);
      } catch(e) {
        console.log("x-user inválido")
      }
    }
  }

  req.usuario = payload; 
     return payload;
}

export function checarRole(usuario, roles_permitidas)
{
  if (!usuario) return false;
  return roles_permitidas.includes(usuario.role);
}