# Cortez Store

Site de e-commerce da Cortez Store, loja de moda masculina. Começamos pelas camisetas.

A ordem do site segue a ordem em que a pessoa decide comprar: **entra pela estética, deseja a
camiseta, descobre a interatividade e fica pela segurança da compra.** Por isso a capa mostra o
produto, a vitrine vem logo depois, e a Roda de cores ganhou uma página própria (Explorar).

## Identidade visual

- **Cores:** Tinta `#0B0A09` (fundo), Pedra `#1B1914` (superfícies), Osso `#EFE9DC` (texto), Cinza quente `#B8B1A1` (apoio), Bronze `#C9A24B` (o único destaque) e Linha `#2E2A25`. Ficam em `src/app/globals.css`.
- **Letras:** Cormorant Garamond nos títulos (mesma família do logotipo) e DM Sans no texto.
- **Logotipo:** `public/brand/`, em branco, dourado e preto, mais o capacete sozinho. É o arquivo enviado, sem redesenho.
- **A lâmina:** a haste do "t" do logotipo vira a linha dourada à esquerda das páginas (`Blade.tsx`).
- **A Roda:** duas rodas, a de dentro escolhe a cor e o anel de fora o claro e o escuro (`ColorWheel.tsx`). Fica na página Explorar; na vitrine, o filtro mostra só as cores que existem no estoque.

## Stack (e por quê)

| Peça | Para que serve | Por que essa |
| --- | --- | --- |
| [Next.js](https://nextjs.org) 16 | O site em si (páginas, rotas, servidor) | Um só projeto faz o site e a parte de servidor (pagamento). Páginas pré-geradas carregam rápido, o que ajuda nas vendas e no Google. |
| TypeScript | JavaScript com tipos | O editor avisa erros antes de você rodar o site. |
| Tailwind CSS | Estilo (cores, espaçamento) | Você estiliza direto no HTML com classes como `text-osso`, sem arquivo CSS gigante. |
| [Supabase](https://supabase.com) | Banco de dados dos produtos (depois: pedidos e login) | Postgres de verdade, com painel visual para cadastrar produtos e plano grátis. |
| [Mercado Pago](https://www.mercadopago.com.br/developers) | Pagamento (Pix, cartão e boleto) | O mais usado no Brasil; o Checkout Pro cuida de toda a tela de pagamento. |
| PWA | "Instalar" o site no celular | O site vira um app na tela inicial sem precisar de loja de aplicativos. |
| [Vercel](https://vercel.com) | Hospedagem | Feita pelos criadores do Next.js, grátis no início e publica a cada push no GitHub. |

## Rodando no seu computador

Você precisa do [Node.js](https://nodejs.org) 20 ou mais novo.

```bash
npm install          # baixa as dependências (só na primeira vez)
cp .env.example .env.local   # opcional: chaves do Supabase, Mercado Pago e contatos
npm run dev          # abre o site em http://localhost:3000
```

Sem o `.env.local` o site já funciona com 3 camisetas de exemplo em 13 cores. Só o botão
"Finalizar compra" avisa que o pagamento está indisponível (e o terminal diz o que configurar).

Outros comandos: `npm run build` (gera a versão de produção e acusa erros) e `npm run lint` (revisa o código).

## Onde fica cada coisa

```
src/
  app/                        Cada pasta aqui vira uma página (rota)
    page.tsx                  Início: capa, mais vendidas, detalhes, a Roda e a marca
    camisetas/page.tsx        Vitrine com filtros (cor, tamanho, modelagem, preço, estoque)
    camisetas/[slug]/         Página de cada camiseta (/camisetas/hoplita?cor=Osso)
    carrinho/page.tsx         Sacola: frete pelo CEP, total e pagamento
    explorar/page.tsx         Explorar cores: a Roda completa (o antigo /provador redireciona para cá)
    ajuda/page.tsx            Frete e prazos, trocas e devoluções, pagamento, dúvidas e contato
    sobre/page.tsx            A identidade Cortez
    conta/page.tsx            Acompanhar pedido, trocas e contato (ainda sem login)
    medidas/page.tsx          Guia de medidas e como medir
    pedido/[status]/          Retorno do Mercado Pago (sucesso, pendente, erro)
    api/checkout/route.ts     Servidor: confere preços, calcula o frete e cria o pagamento
    manifest.ts               Configuração do app instalável (PWA)
    globals.css               Paleta de cores e fontes da marca
  components/                 Peças reutilizáveis (Header, Hero, Catalog, ProductView, CartView...)
    ShirtRender.tsx           A camiseta "de estúdio" em qualquer cor (veja Imagens abaixo)
    ProductImage.tsx          Usa a foto real quando existe; senão, o render
  lib/
    policies.ts               Regras da loja: parcelas, trocas, prazos, frete grátis
    shipping.ts               Frete por região a partir do CEP (o site e o servidor usam o mesmo)
    products.ts               Busca produtos, coleções e a configuração da loja no Supabase (ou usa os de exemplo)
    rows.ts                   Converte as linhas do banco para os tipos do site (e de volta, no painel)
    catalog.ts                Contas sobre a lista de produtos (mais vendidas, cores disponíveis)
    sample-products.ts        Produtos de exemplo, enquanto não há estoque
    color.ts                  Conversões de cor e a % de semelhança da Roda
    site.ts                   Instagram, WhatsApp, e-mail, CNPJ e endereço de retirada
    types.ts                  Formato de Produto e Item da sacola
public/produto/               Mapas de luz e sombra usados pelo render das camisetas
  app/admin/                  O painel da loja (produtos, capa, coleções, filtros)
  app/colecoes/[slug]/        Página de cada coleção
  components/admin/           Telas e formulários do painel
supabase/schema.sql           Cria as tabelas, a segurança e a pasta de fotos no Supabase
```

Arquivos com `"use client"` no topo rodam no navegador (têm cliques, estado,
animação). Os outros rodam no servidor, que é mais rápido e seguro.

## Imagens das camisetas

Enquanto não há fotos, cada camiseta aparece como um **render de estúdio**: o contorno da peça é
pintado com a cor (SVG) e por cima entram dois mapas em tons de cinza, um de sombra e um de luz
(`public/produto/`), que dão dobras, gola em ribana e costura dupla. Trocar a cor não baixa nada
novo, por isso a Roda consegue pintar a camiseta enquanto você gira.

**Quando as fotos chegarem**, envie-as pelo painel (`/admin/produtos`, em cada cor) e o site inteiro
troca sozinho (vitrine, página do produto, sacola, Explorar). No banco, elas ficam assim:

```json
{ "name": "Preto", "hex": "#16140F",
  "photos": { "front": "/fotos/hoplita-preto-frente.jpg", "back": "/fotos/hoplita-preto-costas.jpg",
              "model": "/fotos/hoplita-preto-vestida.jpg", "detail": "/fotos/hoplita-preto-gola.jpg" } }
```

- Proporção **4:5** (ex.: 1600 x 2000), fundo escuro e luz lateral, como o render.
- `model` é alguém vestindo a peça: quando existe, ela vira a 2ª imagem da galeria.
- O painel reduz a foto no navegador (até 2000 px) e guarda no Supabase Storage, pasta `fotos`. O `next.config.ts` já libera o endereço do seu projeto.
- A foto da capa (computador e celular) também é trocada pelo painel, em **Capa**.

## Regras da loja (frete, trocas, parcelas)

Tudo que o cliente lê sobre frete, trocas e pagamento vem de dois arquivos, então o produto, a
sacola, a página de Ajuda e o servidor dizem sempre a mesma coisa:

- `src/lib/policies.ts`: parcelas sem juros, prazo de troca (30 dias), devolução (7 dias, pela lei), primeira troca grátis, dias para postar e o valor do frete grátis.
- `src/lib/shipping.ts`: preço e prazo do frete por região. O estado sai do CEP; a cidade vem do [ViaCEP](https://viacep.com.br) só para mostrar o nome.

O servidor recalcula preço e frete antes de criar o pagamento, então ninguém muda valores pelo navegador.

## Ligando o Supabase e o painel da loja

O painel (`/admin`) é onde você muda a loja sem mexer no código: produtos, fotos, estoque, a capa,
as coleções e os filtros. Tudo que você salva aparece no site em segundos, sem novo deploy.

1. Crie um projeto em [supabase.com](https://supabase.com).
2. Abra `supabase/schema.sql`, troque `seu-email@exemplo.com` (no fim do arquivo) pelo seu e-mail,
   cole tudo em **SQL Editor** e clique em **Run**. Pode rodar de novo quando o arquivo mudar.
3. Em **Authentication > Users > Add user**, crie o usuário com esse e-mail e uma senha
   (marque *Auto Confirm User*).
4. Em **Authentication > Sign In / Providers**, desligue **Allow new users to sign up**: só quem você
   criar consegue entrar.
5. Em **Project Settings > API**, copie a URL e a chave `anon` (ou *publishable*) para o `.env.local`
   e para as variáveis de ambiente da Vercel.
6. Abra `/admin`, entre e clique em **Importar as 3 de exemplo** para começar editando algo pronto.

Como funciona a segurança: a chave `anon` é pública (vai para o navegador), mas o banco tem regras
(RLS) que só deixam **ler** produtos ativos. Criar, editar, apagar e enviar fotos só funciona para
e-mails da tabela `admins`. A tela de login é só a porta; quem confere é o banco.

O que cada tela faz:

- **Produtos**: nome, preço, descrição, modelagem, cores com 4 fotos cada, tamanhos, estoque,
  medidas, tecido, cuidados e coleções. "Mostrar na loja" esconde sem apagar.
- **Capa**: foto do computador e do celular, as três frases, a camiseta em destaque e qual
  coleção aparece logo abaixo da capa.
- **Coleções**: agrupe camisetas (ex.: Lançamento). Cada uma ganha a página `/colecoes/<nome>`,
  um atalho na vitrine e um card na página inicial.
- **Filtros**: liga e desliga cada filtro de `/camisetas`, muda a faixa de preço e esconde cores.

## Ligando o Mercado Pago

1. Em [Suas integrações](https://www.mercadopago.com.br/developers/panel/app), crie uma aplicação (Checkout Pro).
2. Copie o **Access Token de teste** para `MERCADOPAGO_ACCESS_TOKEN` no `.env.local`.
3. Teste com os [cartões de teste](https://www.mercadopago.com.br/developers/pt/docs/checkout-pro/additional-content/your-integrations/test/cards) do Mercado Pago.
4. Para o "3x sem juros" ser verdade, configure o parcelamento sem juros no painel do Mercado Pago (o site limita a 3 parcelas, mas quem decide os juros é a sua conta).

O frete vai para o Mercado Pago junto com o pedido (`shipments.cost`), e o número do pedido
(`external_reference`) volta na página de confirmação.

## Antes de lançar

Os valores abaixo estão no código como **provisórios**. Confira cada um:

- [ ] Fotos reais de cada cor (frente, costas, vestida e detalhe)
- [ ] Preços, cores, estoque, medidas e tecido reais (pelo painel `/admin`)
- [ ] Tabela de frete por região com os valores da sua transportadora (`shipping.ts`)
- [ ] Regras em `policies.ts`: frete grátis a partir de R$ 199, troca em 30 dias, primeira troca grátis, postagem em 2 dias úteis, 3x sem juros
- [ ] WhatsApp, e-mail e horário de atendimento no `.env.local`
- [ ] Razão social e CNPJ (exigidos por lei no site)
- [ ] Parcelamento sem juros configurado no Mercado Pago
- [ ] `NEXT_PUBLIC_SITE_URL` com o domínio final

## Próximos passos

- Provador com a foto do cliente (a IA veste uma vez, a Roda repinta)
- Frete pela API dos Correios ou do Melhor Envio, no lugar da tabela por região
- Avaliações com foto de clientes
- Salvar pedidos no Supabase com o webhook do Mercado Pago (e baixar o estoque)
- Logotipo em alta resolução ou SVG
- Publicar na Vercel e ligar um domínio próprio
