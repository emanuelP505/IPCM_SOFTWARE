export function emailValido(email) {
  const regra = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regra.test(email);
}




const REGEX_NIF_EMPRESA = /^5\d{9}$/;
const REGEX_TELEFONE_AO = /^9[1-79]\d{7}$/;

/**
  * Valida NIF de Angola (empresa ou singular)
  * @param {string} nif
  * @returns {{ valido: boolean, tipo: 'empresa' | 'singular' | null, normalizado: string, erro: string | null }}
 */
export function validarNIF(nif) {
  if (!nif || typeof nif !== 'string') {
    return { valido: false, tipo: null, normalizado: '', erro: 'NIF é obrigatório' };
  }

  // Limpa espaços, traços e pontos, e mete letras em maiúsculas
  const normalizado = nif.trim().toUpperCase().replace(/[\s.\-]/g, '');

  if (REGEX_NIF_EMPRESA.test(normalizado)) {
    return { valido: true,  normalizado, erro: null };
  }

 
  // Para dar erro específico no teu formulário de empresa
  if (/^\d+$/.test(normalizado) && normalizado.length !== 10) {
    return { valido: false,normalizado, erro: 'NIF de empresa deve ter 10 dígitos' };
  }

  if (/^\d+$/.test(normalizado) && !normalizado.startsWith('5')) {
    return { valido: false, tipo: null, normalizado, erro: 'NIF de empresa deve começar por 5' };
  }

  return { valido: false, tipo: null, normalizado, erro: 'Formato de NIF inválido. Empresa: 10 dígitos a começar por 5. Ex: 5410000000' };
}

/**
  * Valida telefone de Angola
  * Aceita: 923000000 | +244923000000 | 244923000000 | +244 923 000 000
  * @param {string} telefone
  * @returns {{ valido: boolean, normalizado: string, formatoE164: string, operadora: string | null, erro: string | null }}
 */
export function validarTelefoneAO(telefone) {
  if (!telefone || typeof telefone !== 'string') {
    return { valido: false, normalizado: '', formatoE164: '', operadora: null, erro: 'Telefone é obrigatório' };
  }

  // 1. Limpa espaços, traços, parênteses
  let limpo = telefone.trim().replace(/[\s\-().]/g, '');

  // 2. Tira o código do país se existir: +244 ou 244
  if (limpo.startsWith('+244')) {
    limpo = limpo.slice(4);
  } else if (limpo.startsWith('244') && limpo.length === 12) {
    limpo = limpo.slice(3);
  }

  // 3. Tira um 0 inicial que alguns metem por engano: 0923...
  if (limpo.startsWith('0') && limpo.length === 10) {
    limpo = limpo.slice(1);
  }

  if (!REGEX_TELEFONE_AO.test(limpo)) {
    return {
      valido: false,
      normalizado: limpo,
      formatoE164: '',
      operadora: null,
      erro: 'Telefone inválido. Deve ter 9 dígitos e começar por 91, 92, 93, 94, 95, 96, 97 ou 99. Ex: 923000000'
    };
  }

  const prefixo = limpo.slice(0, 2);
  const operadoras = {
    '91': 'Movicel', '99': 'Movicel',
    '92': 'Unitel', '93': 'Unitel', '94': 'Unitel', '97': 'Unitel',
    '95': 'Africell', '96': 'Africell'
  };

  return {
    valido: true,
    normalizado: limpo,
    formatoE164: `+244${limpo}`,
    operadora: operadoras[prefixo] || null,
    erro: null
  };
}