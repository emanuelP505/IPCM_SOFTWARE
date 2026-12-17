// Só os helpers de form, nada mais
export function pegarCampo(form, nome) {
  const input = form.querySelector(`[name="${nome}"]`);
  if (!input) return null;
  const wrapper = input.closest('.campo');
  const span = wrapper?.querySelector('.erro');
  return { input, wrapper, span };
}

export function mostrarErro(campoObj, msg) {
  if (!campoObj?.span) return;
  campoObj.span.textContent = msg;
  campoObj.wrapper?.classList.add('tem-erro');
  campoObj.input?.classList.add('tem-erro'); // garante que o input também fica vermelho
}

export function limparCampo(campoOuInput) {
  let wrapper, span, inputEl;

  // Se passares o <input> direto
  if (campoOuInput instanceof HTMLElement) {
    inputEl = campoOuInput;
    wrapper = inputEl.closest('.campo');
    span = wrapper?.querySelector('.erro');
  } else {
    // Se passares o objeto do pegarCampo
    wrapper = campoOuInput?.wrapper;
    span = campoOuInput?.span;
    inputEl = campoOuInput?.input;
  }

  if (span) span.textContent = "";
  wrapper?.classList.remove('tem-erro');
  // Tira também do input, caso o teu CSS pinte o input direto
  inputEl?.classList.remove('tem-erro');
}

export function limparTodos(lista) {
  lista.forEach(c => {
    if (c.span) c.span.textContent = "";
    c.campo?.classList.remove('tem-erro');
  });
}