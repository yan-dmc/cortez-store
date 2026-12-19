# Cortez Store

Site de e-commerce da Cortez Store, loja de moda masculina. Começamos pelas camisetas.

## Stack (e por quê)

| Peça | Para que serve | Por que essa |
| --- | --- | --- |
| [Next.js](https://nextjs.org) 16 | O site em si (páginas, rotas, servidor) | Um só projeto faz o site e a parte de servidor (pagamento). Páginas pré-geradas carregam rápido, o que ajuda nas vendas e no Google. |
| TypeScript | JavaScript com tipos | O editor avisa erros antes de você rodar o site. |
| Tailwind CSS | Estilo (cores, espaçamento) | Você estiliza direto no HTML com classes como `text-cream`, sem arquivo CSS gigante. |
| [Supabase](https://supabase.com) | Banco de dados dos produtos (depois: pedidos e login) | Postgres de verdade, com painel visual para cadastrar produtos e plano grátis. |
| [Mercado Pago](https://www.mercadopago.com.br/developers) | Pagamento (Pix e cartão) | O mais usado no Brasil; o Checkout Pro cuida de toda a tela de pagamento. |
| PWA | "Instalar" o site no celular | O site vira um app na tela inicial sem precisar de loja de aplicativos. |
| [Vercel](https://vercel.com) | Hospedagem | Feita pelos criadores do Next.js, grátis no início e publica a cada push no GitHub. |

## Rodando no seu computador

Você precisa do [Node.js](https://nodejs.org) 20 ou mais novo.

```bash
npm install          # baixa as dependências (só na primeira vez)
cp .env.example .env.local   # opcional: chaves do Supabase e Mercado Pago
npm run dev          # abre o site em http://localhost:3000
```

Sem o `.env.local` o site já funciona com 4 camisetas de exemplo. Só o botão
"Finalizar compra" avisa que o pagamento não está configurado.

Outros comandos: `npm run build` (gera a versão de produção e acusa erros) e `npm run lint` (revisa o código).

## Onde fica cada coisa

```
src/
  app/                       Cada pasta aqui vira uma página (rota)
    page.tsx                 Home: capa + vitrine
    camisetas/page.tsx       Catálogo completo
    camisetas/[slug]/        Página de cada camiseta (/camisetas/classica-preta)
    carrinho/page.tsx        Sacola
    pedido/[status]/         Retorno do Mercado Pago (sucesso, pendente, erro)
    api/checkout/route.ts    Servidor: confere preços e cria o pagamento
    manifest.ts              Configuração do app instalável (PWA)
    globals.css              Paleta de cores e fontes da marca
  components/                Peças reutilizáveis (Header, Hero, ProductCard...)
  lib/
    products.ts              Busca produtos no Supabase (ou usa os de exemplo)
    sample-products.ts       Produtos de exemplo, enquanto não há estoque
    site.ts                  Instagram, WhatsApp e nome da loja
    types.ts                 Formato de Produto e Item da sacola
supabase/schema.sql          Cria a tabela de produtos no Supabase
```

Arquivos com `"use client"` no topo rodam no navegador (têm cliques, estado,
animação). Os outros rodam no servidor, que é mais rápido e seguro.

## Ligando o Supabase

1. Crie um projeto em [supabase.com](https://supabase.com).
2. Em **SQL Editor**, cole o conteúdo de `supabase/schema.sql` e rode.
3. Em **Project Settings > API**, copie a URL e a chave `anon` para o `.env.local`.
4. Cadastre produtos em **Table Editor > products**.

## Ligando o Mercado Pago

1. Em [Suas integrações](https://www.mercadopago.com.br/developers/panel/app), crie uma aplicação (Checkout Pro).
2. Copie o **Access Token de teste** para `MERCADOPAGO_ACCESS_TOKEN` no `.env.local`.
3. Teste com os [cartões de teste](https://www.mercadopago.com.br/developers/pt/docs/checkout-pro/additional-content/your-integrations/test/cards) do Mercado Pago.

O preço de cada item é sempre conferido no servidor (`api/checkout/route.ts`), então
ninguém consegue mudar o valor pelo navegador.

## Próximos passos

- Fotos reais das camisetas (hoje são desenhos provisórios)
- Filtro por roda de cores na vitrine
- Provador com IA na página do produto
- Salvar pedidos no Supabase com o webhook do Mercado Pago
- Publicar na Vercel e ligar um domínio próprio
