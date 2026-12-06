/**
 * Dados da empresa que usa o app. O padrão é a Tababog; cada outra empresa tem a sua própria instalação (projeto na
 * Vercel + banco) e troca estes valores pelas variáveis NEXT_PUBLIC_EMPRESA_* (ver docs/outra-empresa.md).
 * As variáveis são NEXT_PUBLIC porque os mesmos textos aparecem em componentes do navegador; nenhuma é segredo.
 */
const ou = (valor: string | undefined, padrao: string) => (valor && valor.trim()) || padrao;

const uf = ou(process.env.NEXT_PUBLIC_EMPRESA_UF, "CT").toUpperCase();
const pastaMarca = ou(process.env.NEXT_PUBLIC_EMPRESA_PASTA_MARCA, "").replace(/\/$/, "");
const socios = ou(process.env.NEXT_PUBLIC_EMPRESA_SOCIOS, "Alessandro,Emmanuel")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

/** "A", "A and B", "A, B and C" (ou com "or"). */
function juntar(nomes: string[], conjuncao: "and" | "or") {
  if (nomes.length <= 1) return nomes[0] ?? "";
  return `${nomes.slice(0, -1).join(", ")} ${conjuncao} ${nomes[nomes.length - 1]}`;
}

export const EMPRESA = {
  /** Razão social como sai no contrato. */
  nome: ou(process.env.NEXT_PUBLIC_EMPRESA_RAZAO_SOCIAL, "TABABOG CONSTRUCTION, LLC"),
  /** Nome completo em textos corridos (assinatura da proposta, cabeçalho do portfólio). */
  nomeCompleto: ou(process.env.NEXT_PUBLIC_EMPRESA_NOME_COMPLETO, "Tababog Construction LLC"),
  /** Como a empresa se apresenta ao cliente nas mensagens. */
  marca: ou(process.env.NEXT_PUBLIC_EMPRESA_MARCA, "Tababog Construction"),
  /** Nome curto, ao lado da logo e nos convites da equipe. */
  curto: ou(process.env.NEXT_PUBLIC_EMPRESA_NOME_CURTO, "Tababog"),
  /** Nome do app (título da aba, tela de login, ícone na tela inicial). */
  app: ou(process.env.NEXT_PUBLIC_EMPRESA_NOME_APP, "Tababog Obras"),
  endereco: ou(process.env.NEXT_PUBLIC_EMPRESA_ENDERECO, "129 Louisiana Ave., Bridgeport, CT 06610"),
  telefone: ou(process.env.NEXT_PUBLIC_EMPRESA_TELEFONE, "(475) 298-5931"),
  // Registro de Home Improvement Contractor em CT (confirmado pelo Alessandro em 05/11/2026)
  hic: ou(process.env.NEXT_PUBLIC_EMPRESA_LICENCA, process.env.TABABOG_HIC || "HIC.0655127"),
  responsavel: ou(process.env.NEXT_PUBLIC_EMPRESA_RESPONSAVEL, "Alessandro de Oliveira"),
  /** Quem assina as mensagens para o cliente. */
  sociosE: juntar(socios, "and"),
  sociosOu: juntar(socios, "or"),
  cidade: ou(process.env.NEXT_PUBLIC_EMPRESA_CIDADE, "Bridgeport"),
  estado: ou(process.env.NEXT_PUBLIC_EMPRESA_ESTADO, "Connecticut"),
  uf,
  /** Logo e ícones: public/logo.svg, icon-*.png... ou a mesma lista de arquivos dentro da pasta da marca. */
  logo: `${pastaMarca}/logo.svg`,
  pastaMarca,
  /** Portfólio (fotos, sócios, avaliações) é conteúdo da Tababog; outra empresa mostra só o cabeçalho. */
  temPortfolio: process.env.NEXT_PUBLIC_EMPRESA_PORTFOLIO ? process.env.NEXT_PUBLIC_EMPRESA_PORTFOLIO === "1" : !process.env.NEXT_PUBLIC_EMPRESA_MARCA,
  /** O contrato em PDF segue o Home Improvement Act de Connecticut: só vale para empresa de CT. */
  temContrato: uf === "CT",
  /** A logo embutida no PDF do contrato é a da Tababog. */
  logoPadrao: pastaMarca === "",
};
