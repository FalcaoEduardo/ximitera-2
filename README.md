# Ximiteraa Motors · site imersivo

Site estático (HTML, CSS e JS, sem instalação). Mesma base dos projetos R.brands e Galápagos: cenas com profundidade, seções fixas e mapa 3D.

## Abrir
Dê dois cliques em `ABRIR site Ximiteraa.bat`, na pasta `sites-imersivos`. Endereço: http://127.0.0.1:8770

## Editar
Textos, preços, WhatsApp e links ficam em `site/content.js`. O preço "R$ 40" também aparece em `site/index.html` (descrição para Google e redes, e texto para quem está sem JavaScript).
Cores: início de `site/style.css`.
Depois de mudar um arquivo `.js` ou `.css`, aumente o `?v=1` dele em `index.html`, para o navegador não usar a versão antiga.

## Refazer as imagens
Precisa de Python com pillow e numpy; `cenas.py` também precisa de onnxruntime. Dentro de `ferramentas/`:

    python mascote.py      # tira o logo colado entre as rodas do mascote
    python logo.py         # deixa "Motors" legível no fundo escuro
    python preparar.py     # amplia e trata as fotos, cria a imagem de compartilhamento
    python cenas.py ../../rbrands-imersivo/ferramentas/modelo/depth.onnx

## Origem das imagens
| Uso | Origem | Licença |
|---|---|---|
| Logo, mascote, favicon | ximiteraamotors.com.br | da própria marca |
| Capa (`rastros`), ponte (`costa`), túnel, motos à noite | StockSnap: XVUWO4NABN, L6NXXOYXNL, WP59DNNL2G, 2F43546631 | CC0 |
| Pôr do sol (`porsol`) | rawpixel 6034773 | CC0 |
| Penha, Piçarras, Navegantes | Flickr MTur Destinos, Renato Soares: 39337965050, 40156409464, 26272916297 | domínio público |
| Mapa | Esri World Imagery; AWS Terrain Tiles | uso com crédito (no rodapé); conferir os termos da Esri para uso comercial |

As fotos da internet têm entre 960 e 1024 px de largura e foram ampliadas. Para mais nitidez, troque os arquivos em `ferramentas/originais/` por versões maiores e refaça as imagens.

## Antes de publicar
- Conferir preços, anos das motos, caução e contratos.
- Conferir os três textos do mapa e as respostas de caução, contrato e quilometragem em Dúvidas: foram escritos a partir de outros trechos do site antigo.
- Publicar só o conteúdo de `site/`, mantendo o arquivo `CNAME` do repositório atual.
