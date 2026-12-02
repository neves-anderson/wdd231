import { itensTecnologia } from '../dados/itens.mjs';

document.addEventListener("DOMContentLoaded", () => {
  gerenciarMensagemVisita();
  renderizarCartoes();
});

function gerenciarMensagemVisita() {
  const containerMensagem = document.getElementById("mensagem-visita");
  const chaveUltimaVisita = "ultimaVisitaSobrePage";
  const agora = Date.now();
  const ultimaVisita = localStorage.getItem(chaveUltimaVisita);
  let mensagem = "";

  if (!ultimaVisita) {
    mensagem = "Boas-vindas! Entre em contato conosco caso tenha alguma dúvida.";
  } else {
    const diferencaMs = agora - parseInt(ultimaVisita, 10);
    const umDiaMs = 24 * 60 * 60 * 1000;
    const diasDecorridos = Math.floor(diferencaMs / umDiaMs);

    if (diferencaMs < umDiaMs) {
      mensagem = "Já voltou? Que legal!";
    } else if (diasDecorridos === 1) {
      mensagem = "Seu último acesso foi há 1 dia.";
    } else {
      mensagem = `Seu último acesso foi há ${diasDecorridos} dias.`;
    }
  }
  containerMensagem.textContent = mensagem;
  localStorage.setItem(chaveUltimaVisita, agora.toString());
}

function renderizarCartoes() {
  const containerGrid = document.getElementById("grid-cartoes");

  itensTecnologia.forEach((item, index) => {
    const article = document.createElement("article");
    article.classList.add("card");
    article.id = `card-${index + 1}`;
   
    const h2 = document.createElement("h2");
    h2.textContent = item.nome;

    const figure = document.createElement("figure");
    const img = document.createElement("img");
    img.src = item.imagem;
    img.alt = item.nome;
    img.width = 300;
    img.height = 200;

    const figcaption = document.createElement("figcaption");
    figcaption.textContent = item.nome;

    figure.appendChild(img);
    figure.appendChild(figcaption);

    const address = document.createElement("address");
    address.textContent = item.endereco;

    const p = document.createElement("p");
    p.textContent = item.descricao;

    const button = document.createElement("button");
    button.textContent = "Saiba mais";
    button.addEventListener("click", () => {
      alert(`Mais informações sobre ${item.nome} em breve!`);
    });

    article.appendChild(h2);
    article.appendChild(figure);
    article.appendChild(address);
    article.appendChild(p);
    article.appendChild(button);

    containerGrid.appendChild(article);
  });
}