import { pegarCampo, mostrarErro, limparTodos, limparCampo } from '../../utils/form.js';
import { emailValido } from '../../utils/validacao.js';

const form = document.querySelector('#ativar-conta');

if (form) {
  // Limpa erro enquanto digita - só para este form
  form.querySelectorAll('input').forEach(input => {
    input.addEventListener('input', () => {
      const valor = input.value.trim();
      if (valor === "") return;

      if (input.name === "email") {
        if (emailValido(valor)) limparCampo(pegarCampo(form, "email"));
      } else {
        limparCampo(pegarCampo(form, input.name));
      }

      if (input.name === "senha" || input.name === "confirmarSenha") {
        const senha = form.querySelector('[name="senha"]');
        const confirmar = form.querySelector('[name="confirmarSenha"]');
        if (senha && confirmar && senha.value && senha.value === confirmar.value) {
          limparCampo(pegarCampo(form, "confirmarSenha"));
        }
      }
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const dados = Object.fromEntries(new FormData(form));
    console.log(form.id);

    const spanGeral = form.querySelector('#erro-geral');
    if (spanGeral) spanGeral.textContent = "";

    const cCodigo = pegarCampo(form, 'codigo');
    const cEmail = pegarCampo(form, 'email');
    const cSenha = pegarCampo(form, 'senha');
    const cConfirmar = pegarCampo(form, 'confirmarSenha');
    const todos = [cCodigo, cEmail, cSenha, cConfirmar];
    limparTodos(todos);

    let temErro = false;

    // FALLBACK: tudo vazio -> erro em todos de uma vez
    const tudoVazio = todos.every(c => !c.input?.value.trim());
    if (tudoVazio) {
      todos.forEach(c => mostrarErro(c, "Preencha este campo"));
      return;
    }

    if (!dados.codigo?.trim()) {
      mostrarErro(cCodigo, "Preencha este campo");
      temErro = true;
    }

    if (!dados.email?.trim()) {
      mostrarErro(cEmail, "Preencha este campo");
      temErro = true;
    } else if (!emailValido(dados.email)) {
      mostrarErro(cEmail, "O seu e-mail é inválido");
      temErro = true;
    }

    if (!dados.senha) {
      mostrarErro(cSenha, "Preencha este campo");
      temErro = true;
    }
    if (!dados.confirmarSenha) {
      mostrarErro(cConfirmar, "Preencha este campo");
      temErro = true;
    } else if (dados.senha && dados.senha !== dados.confirmarSenha) {
      mostrarErro(cConfirmar, "A sua senha deve ser igual");
      temErro = true;
    }

    if (temErro) return;
    
    
    const botao = e.submitter || form.querySelector('button[type="submit"]');
    
    const textoOriginal = botao.textContent;
        
    botao.disabled = true;
    botao.textContent = "Ativando...";
    try
    {
      const dadosAtivacao = 
      {
       codigo : dados.codigo,
        email: dados.email,
        senha : dados.senha
      }
      const res = await fetch('/api/auth/ativar-conta', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dadosAtivacao)
      });
      const dadosDaAPI = await res.json();
      
        if (!res.ok) {
        if (spanGeral) spanGeral.textContent = dadosDaAPI.mensagem || "Credenciais inválidos";
          
        return;
      }
      //console.log("Sucesso")
      window.location.href = './homepage.html';
    }
    catch(erro){
      spanGeral.textContent = "Sem ligação, verifica a tua internet";

      console.error(erro)
    }
   finally{
     botao.disabled = false;
        
     botao.textContent = textoOriginal;
   }
    
     });
}