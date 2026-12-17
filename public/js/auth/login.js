import { pegarCampo, mostrarErro, limparTodos, limparCampo } from '../../utils/form.js';
import { emailValido } from '../../utils/validacao.js';

const form = document.querySelector('#entrar');
console.log("form encontrado?", form);

if (form) {
  // Limpa erro enquanto digita - só para este form
  form.querySelectorAll('input').forEach(input => {
    input.addEventListener('input', () => {
      const valor = input.value.trim();
      if (valor === "") return;

      const campoAtual = pegarCampo(form, input.name);

      if (input.name === "email") {
        if (emailValido(valor)) limparCampo(campoAtual);
      } else {
        limparCampo(campoAtual);
      }
    });
  });

  form.addEventListener('submit', async (e) => {
  e.preventDefault();
  
    const dados = Object.fromEntries(new FormData(form));
    console.log(form.id, dados);
    const spanGeral = form.querySelector('#erro-geral');
    if (spanGeral) spanGeral.textContent = "";

    const cEmail = pegarCampo(form, 'email');
    const cSenha = pegarCampo(form, 'senha');
    limparTodos([cEmail, cSenha]);

    let temErro = false;

    // FALLBACK: se estiver tudo vazio, mostra erro nos 2 de uma vez
    const tudoVazio = !dados.email?.trim() && !dados.senha?.trim();
    if (tudoVazio) {
      mostrarErro(cEmail, "Preencha este campo");
      mostrarErro(cSenha, "Preencha este campo");
      return;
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

    if (temErro) return;

    // Backend
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dados)
      });
      const dadosDaAPI = await res.json();

      if (!res.ok) {
        if (spanGeral) spanGeral.textContent = dadosDaAPI.mensagem || "Email ou senha incorretos";
        return;
      }

      localStorage.setItem('token', dadosDaAPI.usuario?.token);
      localStorage.setItem('usuarioLogado', JSON.stringify(dadosDaAPI.usuario));
      const role = dadosDaAPI.usuario?.role;

      if (role === 'finalista') window.location.href = './homepage.html';
      else if (role === 'direcao') window.location.href = './dashboard-escolar.html';
      else if (role === 'empresa') window.location.href = './dashboard-empresarial.html';

    } catch (erro) {
      if (spanGeral) spanGeral.textContent = "Sem ligação, verifica a tua internet";
      console.log(erro);
    }
  });
}
console.log("Saiu")