

import { pegarCampo, mostrarErro, limparTodos, limparCampo } from '../../utils/form.js';
import { emailValido , validarNIF, validarTelefoneAO } from '../../utils/validacao.js';

const form = document.querySelector('#registrar-empresa');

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
    console.log(form.id, dados);

    const spanGeral = form.querySelector('#erro-geral');
    if (spanGeral) spanGeral.textContent = "";

    const cNome = pegarCampo(form, 'nome-empresarial');
      const cNIF = pegarCampo(form, 'nif');
      const cTelefone = pegarCampo(form, 'telefone');
      const cEmail = pegarCampo(form, 'email');
    const cSector =  pegarCampo(form, 'sector');
      const cSenha = pegarCampo(form, 'senha');
    
      const cConfirmar = pegarCampo(form, 'confirmarSenha');
      const todos = [cNome, cNIF, cTelefone, cEmail, cSector,cSenha, cConfirmar];
      limparTodos(todos);

      let temErro = false;

      // FALLBACK: tudo vazio -> erro em todos de uma vez
      const tudoVazio = todos.every(c => !c.input?.value.trim());
      if (tudoVazio) {
        todos.forEach(c => mostrarErro(c, "Preencha este campo"));
        return;
      }

      if (!dados['nome-empresarial']?.trim()) {
        mostrarErro(cNome, "Preencha este campo");
        temErro = true;
      }

 

        if (!dados.nif.trim()) {
          mostrarErro(cNIF, "Preencha este campo");
          temErro = true;
        } else {
          const resultadoNIF = validarNIF(dados.nif); // guarda o resultado numa variável
        
          if (!resultadoNIF.valido) {
            mostrarErro(cNIF, resultadoNIF.erro); // erro vem do RESULTADO, não do nif
            temErro = true;
          } else {
            // Aqui podes usar o valor já limpo
            dados.nif = resultadoNIF.normalizado; // ex: "5410000000" sem espaços
          }
        }
      if (!dados.telefone?.trim()) {
        mostrarErro(cTelefone, "Preencha este campo");
        temErro = true;
      } else {
          const resultadoTelefone = validarTelefoneAO(dados.telefone); // guarda o resultado numa variável
        
          if (!resultadoTelefone.valido) {
            mostrarErro(cTelefone, resultadoTelefone.erro); // erro vem do RESULTADO, não do nif
            temErro = true;
          } else {
            // Aqui podes usar o valor já limpo
            dados.telefone= resultadoTelefone.normalizado; // ex: "5410000000" sem espaços
          }

          }

      if (!dados.email?.trim()) {
        mostrarErro(cEmail, "Preencha este campo");
        temErro = true;
      } else if (!emailValido(dados.email)) {
        mostrarErro(cEmail, "O seu e-mail é inválido");
        temErro = true;
      }

     if(!dados.sector){
       mostrarErro(cSector, "Preencha este campo");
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
    botao.textContent = "Enviando registro...";
    try
    {
      
      const dadosEmpresa = 
      {
          "nome-empresarial": dados['nome-empresarial'],
          telefone: dados.telefone,
          nif: dados.nif,
          email: dados.email,
          senha: dados.senha,
          sector: dados.sector
      };
      const res = await fetch('/api/auth/registrar-empresa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dadosEmpresa)
      });
      const dadosDaAPI = await res.json();
      
        if (!res.ok) {
        if (spanGeral) spanGeral.textContent = dadosDaAPI.mensagem || "Não foi possível registrar.Tente de novo";
          
        return;
      }
      console.log("Aguarde confirmação")
     // window.location.href = './homepage.html';
    }
    catch(erro){
      if(spanGeral)spanGeral.textContent = "Sem ligação, verifica a tua internet";

      console.error(erro)
    }
   finally{
     botao.disabled = false;
        
     botao.textContent = textoOriginal;
   }
    
    
  });
}