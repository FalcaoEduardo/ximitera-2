/* Ximiteraa Motors · conteúdo do site. Edite só aqui para trocar textos, preços, fotos e links.
   Aceita <b>, <em> (cor de destaque) e <br>. Textos e valores extraídos de ximiteraamotors.com.br em 23/12/2026. */
(function () {
  /* número com 55 (Brasil): sem ele o link do WhatsApp não abre a conversa certa */
  var ZAP = "5549998348797";
  function zap(t) { return "https://wa.me/" + ZAP + (t ? "?text=" + encodeURIComponent(t) : ""); }

  window.XM = {
    logo: "img/logo.png", mascote: "img/mascote.webp",
    menu: [["Vantagens", "#vantagens"], ["Planos", "#planos"], ["Rota Final", "#rota-final"], ["Dúvidas", "#duvidas"]],
    menuBotao: ["WhatsApp", zap("Olá! Quero alugar uma moto.")],
    zap: zap("Olá! Vim pelo site e quero alugar uma moto."),

    capa: {
      kicker: "Penha-SC e região",
      titulo: "Alugue sua moto a partir de <em>R$ 40 por dia</em>",
      texto: "Comece a fazer sua renda com entregas, sem se preocupar com IPVA, seguro ou aprovação de crédito burocrática.",
      botoes: [["Ver planos", "#planos"], ["Falar no WhatsApp", zap("Olá! Quero alugar uma moto.")]]
    },

    portal: {
      titulo: "Facilitando a vida de <em>quem corre atrás.</em>",
      texto: "Você pega a moto revisada, paga por semana e já sai para rodar. O IPVA e o licenciamento ficam com a gente.",
      pilulas: ["Comece a faturar já", "Moto econômica e revisada", "Sem burocracia"],
      foto: "img/noite.webp", alt: "Motos rodando à noite na cidade"
    },

    numeros: [
      { p: "R$ ", v: 40, l: "por dia no plano Econômica, cobrado por semana" },
      { v: 1000, s: " km", l: "por semana inclusos nos planos de locação" },
      { p: "até ", v: 50, s: " km/L", l: "de economia para sobrar mais no fim do dia" }
    ],

    rodar: {
      titulo: "Tudo para você <em>rodar tranquilo.</em>",
      cartoes: [
        ["KM Livre", "Rode o quanto quiser. Solicite o adicional que libera você para fazer quantas entregas aguentar."],
        ["Seguro Total", "Proteção contra roubo e furto inclusa no valor da semanalidade. Zero dor de cabeça."],
        ["Rastreamento", "Fique tranquilo e seguro: nossa frota é totalmente rastreada."]
      ]
    },

    vantagens: {
      titulo: "Você acelera. <em>A gente cuida do resto.</em>",
      itens: [
        ["frota", "Frota renovada", "Motos revisadas e modelos novos para garantir sua segurança e conforto no dia a dia."],
        ["economia", "Economia real", "Motos que fazem até 50 km/L. Esqueça IPVA, licenciamento e desvalorização."],
        ["manutencao", "Manutenção", "Planos com manutenção preventiva e corretiva, conforme a necessidade do cliente."],
        ["suporte", "Suporte ágil", "Teve algum imprevisto? Nossa equipe está pronta para te atender via WhatsApp."],
        ["indique", "Indique e ganhe", "Trouxe um amigo para a Ximiteraa? Você ganha desconto na sua próxima semana."]
      ]
    },

    planos: {
      titulo: "Escolha <em>sua moto.</em>",
      texto: "Pagamento semanal flexível, que cabe no seu bolso.",
      itens: [
        { nome: "Econômica", moto: "110cc", dia: 40, semana: "R$ 280 por semana", contrato: "Contrato mínimo de 3 meses",
          lista: ["1.000 km por semana", "Motos 2025/2026", "Seguro veicular", "Moto revisada"], botao: ["Quero a Econômica", zap("Quero o plano Econômica")] },
        { nome: "Premium", moto: "160cc Start", dia: 47, semana: "R$ 329 por semana", contrato: "Contrato mínimo de 3 meses", selo: "Mais escolhido",
          lista: ["1.000 km por semana", "Motos 2022/2023", "Seguro veicular", "Moto revisada"], botao: ["Quero a Premium", zap("Quero o plano Premium")] },
        { nome: "Potência", moto: "160cc Fan", dia: 50, semana: "R$ 350 por semana", contrato: "Contrato mínimo de 3 meses",
          lista: ["1.000 km por semana", "Motos 2022/2023", "Seguro veicular", "Moto revisada"], botao: ["Quero a Potência", zap("Quero o plano Potência")] }
      ],
      nota: "Os planos de locação exigem caução de <b>R$ 600</b>.",
      ponte: ["Quer ficar com a moto? Conheça o Rota Final", "#rota-final"]
    },

    rota: {
      kicker: "Plano Rota Final", titulo: "A moto é <em>sua</em> no final.",
      chamada: "Aluguel que vira <em>compra.</em>",
      dia: 57, semana: "R$ 399 por semana", contrato: "Contrato de 24 meses",
      lista: ["A moto é sua no final", "Motos seminovas", "Seguro veicular", "Manutenção compartilhada"],
      botao: ["Quero o Rota Final", zap("Quero o plano Rota Final")]
    },

    regiao: {
      titulo: "Penha <em>e região.</em>",
      /* coordenadas do centro de cada cidade, não de um endereço da loja */
      paradas: [
        { nome: "Penha", lat: -26.7755, lng: -48.6350, z: 12.7, pitch: 58, brg: 20, foto: "img/penha.webp", alt: "Praia de Armação do Itapocorói, em Penha", texto: "Nossa cidade, no litoral norte de Santa Catarina." },
        { nome: "Balneário Piçarras", lat: -26.7600, lng: -48.6720, z: 13, pitch: 60, brg: -25, foto: "img/picarras.webp", alt: "Orla de Balneário Piçarras", texto: "Cidade vizinha, logo ao lado de Penha." },
        { nome: "Navegantes", lat: -26.8800, lng: -48.6450, z: 12.6, pitch: 58, brg: 10, foto: "img/navegantes.webp", alt: "Avenida Beira-Mar de Navegantes", texto: "Ao sul de Penha, com a orla da Avenida Beira-Mar." }
      ]
    },

    faq: {
      titulo: "Dúvidas <em>de quem vai rodar.</em>",
      itens: [
        ["Como funciona o pagamento?", "O pagamento é pré-pago e semanal. Você paga para rodar na semana seguinte, via PIX ou dinheiro."],
        ["O que acontece se a moto quebrar?", "Você entra em contato com nosso suporte e indicamos a oficina parceira mais próxima. Verificamos a disponibilidade de troca e, se não houver moto disponível na frota, o valor proporcional até o conserto é restituído."],
        ["Precisa de caução?", "Sim. Os planos de locação exigem caução de R$ 600."],
        ["Qual é o tempo mínimo de contrato?", "Três meses nos planos Econômica, Premium e Potência. No Rota Final, em que a moto fica com você, o contrato é de 24 meses."],
        ["Tem limite de quilometragem?", "Os planos de locação incluem 1.000 km por semana. Se precisar de mais, solicite o adicional de KM Livre."]
      ]
    },

    contato: {
      titulo: "Bora <em>rodar?</em>", texto: "Chama no WhatsApp e escolha sua moto.",
      botao: ["(49) 99834-8797", zap("Olá! Quero alugar uma moto.")], insta: ["@ximiteraamotors", "https://www.instagram.com/ximiteraamotors/"]
    },

    rodape: {
      texto: "© 2026 Ximiteraa Motors. Todos os direitos reservados.",
      autor: ["Desenvolvido por SamisTech", "https://samistech.com.br"],
      creditos: "Fotos de Penha, Piçarras e Navegantes: Renato Soares/MTur (domínio público). Demais fotos: StockSnap e rawpixel (CC0). Mapa: Esri, Maxar, Earthstar Geographics; relevo Mapzen/AWS Terrain Tiles; MapLibre GL JS."
    }
  };
})();
