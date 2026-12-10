//UTILS
function emailValido(email) {
  const regra = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regra.test(email);
}


const forms = document.querySelectorAll('.painel');

forms.forEach(form => {
  form.addEventListener('submit',async (e) => {
    e.preventDefault(); // não deixa a página recarregar
      
      const dados = Object.fromEntries(new FormData(form));
    
    console.log(form.id, dados);
if(form.id === 'entrar'){
  const inputEmail = form.querySelector('[name="email"]');
  const spanEmail = inputEmail.closest('.campo').querySelector('.erro');
  const inputSenha = form.querySelector('[name="senha"]');
  const spanSenha = inputSenha.closest('.campo').querySelector('.erro');
  const spanGeral = form.querySelector('#erro-geral');

  // 1. Limpa tudo no início
  spanEmail.textContent = "";
  spanSenha.textContent = "";
  spanGeral.textContent = "";
  inputEmail.closest('.campo').classList.remove('tem-erro');
  inputSenha.closest('.campo').classList.remove('tem-erro');

  // 2. Valida
  let temErro = false;

  if(!emailValido(dados.email)){
    spanEmail.textContent = "O seu e-mail é inválido";
    inputEmail.closest('.campo').classList.add('tem-erro');
    temErro = true;
  }
  if(!dados.senha){
    spanSenha.textContent = "Preenche a tua senha";
    inputSenha.closest('.campo').classList.add('tem-erro');
    temErro = true;
  }

  if(temErro) return; // Não manda para o backend se tiver erro no campo

  // 3. Se passou na validação, manda para o backend
  try{
    const res = await fetch('/api/auth/login',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify(dados)
    });
    
    const dadosDaAPI = await res.json();

    if(!res.ok){ // <--- aqui é res.ok, não dadosDaAPI.ok
      spanGeral.textContent = dadosDaAPI.mensagem || "Email ou senha incorretos";
      return;
    }

    // Deu certo!
    console.log("Login feito", dadosDaAPI);
    // Aqui guardas o token e mandas para o dashboard
     localStorage.setItem('token',dadosDaAPI.usuario?.token)
    localStorage.setItem('usuarioLogado', JSON.stringify(dadosDaAPI.usuario))     
     const usuario = dadosDaAPI.usuario;
     const role = dadosDaAPI.usuario?.role;
     if(role==='finalista'){
       window.location.href = './homepage.html';
    return;
     }
     if(role==='direcao'){
        window.location.href = './dashboard-escolar.html';
    return;
     }
     if(role ==='empresa'){
        window.location.href = './dashboard-empresarial.html';
    return;
     }
     else{
        
     }
     
  }catch(erro){
    spanGeral.textContent = "Sem ligação, verifica a tua internet";
    console.log(erro);
  }
}
     
     if(form.id==='ativar-conta'){
      
    } 
    if(form.id==='registrar-empresa'){
      
    }

    // Se for o entrar: {email: "...", senha: "..."}
    // Se for ativar: {codigo: "...", email: "...", senha: "..."}

    // Aqui é onde vais entregar ao backend
    // fetch('/api/' + form.id, { method: 'POST', body: JSON.stringify(dados) })
  });
});


