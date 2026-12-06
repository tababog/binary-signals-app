# Instalar o app para outra empresa

Cada empresa tem a sua própria instalação: um projeto na Vercel e um banco no Supabase só dela, com o mesmo código.
Os dados de uma empresa nunca ficam no banco de outra. Sem as variáveis abaixo, o app é o da Tababog.

## Passo a passo

1. Supabase: criar um projeto novo (banco + bucket privado `comprovantes`), como em `docs/hospedagem.md`.
2. Vercel: criar um projeto novo apontando para este repositório.
3. Variáveis de sempre: `DATABASE_URL`, `DIRECT_URL`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `AUTH_SECRET` (um
   segredo novo para cada empresa), `ANTHROPIC_API_KEY`, `ADMIN1_NOME`, `ADMIN1_EMAIL`, `ADMIN1_SENHA`.
4. Variáveis da empresa (todas `NEXT_PUBLIC_EMPRESA_*`, lidas em `src/lib/empresa.ts`):

| Variável | Exemplo |
| --- | --- |
| `NEXT_PUBLIC_EMPRESA_MARCA` | `Acme Remodeling` (obrigatória: é ela que tira o app do modo Tababog) |
| `NEXT_PUBLIC_EMPRESA_NOME_COMPLETO` | `Acme Remodeling LLC` |
| `NEXT_PUBLIC_EMPRESA_RAZAO_SOCIAL` | `ACME REMODELING, LLC` |
| `NEXT_PUBLIC_EMPRESA_NOME_CURTO` | `Acme` |
| `NEXT_PUBLIC_EMPRESA_NOME_APP` | `Acme Obras` |
| `NEXT_PUBLIC_EMPRESA_ENDERECO` | `10 Main St, Framingham, MA 01701` |
| `NEXT_PUBLIC_EMPRESA_TELEFONE` | `(617) 555-0100` |
| `NEXT_PUBLIC_EMPRESA_LICENCA` | número da licença/registro do estado |
| `NEXT_PUBLIC_EMPRESA_RESPONSAVEL` | `João Silva` |
| `NEXT_PUBLIC_EMPRESA_SOCIOS` | `João,Maria` (quem assina as mensagens para o cliente) |
| `NEXT_PUBLIC_EMPRESA_CIDADE` | `Framingham` |
| `NEXT_PUBLIC_EMPRESA_ESTADO` | `Massachusetts` |
| `NEXT_PUBLIC_EMPRESA_UF` | `MA` |
| `NEXT_PUBLIC_EMPRESA_PASTA_MARCA` | `/marcas/acme` |

5. Logo e ícones: criar `public/marcas/<empresa>/` com `logo.svg`, `icon-192.png`, `icon-512.png`,
   `icon-maskable-512.png`, `apple-touch-icon.png` e `favicon-48.png`, e fazer o commit.
6. Publicar. As variáveis `NEXT_PUBLIC_*` entram na construção: mudou uma, precisa publicar de novo.

## O que muda para outra empresa

- Portfólio (fotos, sócios, avaliações) não aparece: a proposta mostra só o cabeçalho com a logo e o nome.
- O contrato em PDF só existe para empresa de Connecticut (`UF=CT`), porque segue o Home Improvement Act de CT.
  Mesmo em CT, o contrato sai sem logo (a logo embutida é a da Tababog).
- Os custos fixos são cadastrados à mão na página *Empresa* (a planilha do Drive é da Tababog).
- A instalação começa sem custos fixos e sem dados.

## O que ainda é da Tababog (falta fazer)

- Cor azul `#1b3f7d` do app e da proposta.
- Página *Preços*: o filtro "Fairfield County x resto de CT".
- Sugestão de endereço: começa por Connecticut e estados vizinhos.
- Google Agenda dos sócios e planilha de fluxo de caixa do Drive: só funcionam com as contas da Tababog.
