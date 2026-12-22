// Cotações de grãos publicadas pela cooperativa da região na própria página
// inicial ("COTAÇÕES ... PARA dd/mm/aaaa MANHÃ", por região). Só as emissoras
// com COOP_QUOTES na config usam (hoje: Sarandi, com a Cotrisal).

const TIMEOUT_MS = 15000;
const PAGE_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
  'Accept-Language': 'pt-BR,pt;q=0.9',
};

const ENTITIES = { nbsp: ' ', amp: '&', Ccedil: 'Ç', ccedil: 'ç', Otilde: 'Õ', otilde: 'õ', Atilde: 'Ã', atilde: 'ã' };

const toText = (html) =>
  html
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name] ?? whole)
    .replace(/\s+/g, ' ');

const GRAINS = {
  soja: /SOJA\s*:?\s*R\$\s*([\d.,]+)/i,
  milho: /MILHO\s*:?\s*R\$\s*([\d.,]+)/i,
  trigo: /TRIGO[^:R]*:?\s*R\$\s*([\d.,]+)/i,
};

function readPrices(block) {
  const prices = {};
  for (const [key, re] of Object.entries(GRAINS)) {
    const value = Number((block.match(re)?.[1] || '').replace(/\./g, '').replace(',', '.'));
    if (value > 0) prices[key] = value;
  }
  return prices;
}

export function parseCoopQuotes(html) {
  const text = toText(html);
  const head = text.match(/COTA(?:Ç|C)(?:Õ|O)ES[^\d]{0,40}?PARA\s+(\d{2}\/\d{2}\/\d{4})\s*(MANH[ÃA]|TARDE)?/i);
  if (!head) return null;

  // Depois do título vêm os blocos "Região Norte" e "Região Noroeste".
  const after = text.slice(head.index, head.index + 600);
  const regions = after
    .split(/(?=Regi[ãa]o\s+(?:Norte|Noroeste)\b)/i)
    .slice(1)
    .map((block) => ({
      name: /noroeste/i.test(block.slice(0, 20)) ? 'Região Noroeste' : 'Região Norte',
      prices: readPrices(block),
    }))
    .filter((r) => Object.keys(r.prices).length > 0)
    // A página repete as cotações (faixa do topo e quadro): fica a primeira de cada região.
    .filter((r, i, all) => all.findIndex((o) => o.name === r.name) === i);
  if (regions.length === 0) return null;

  return { date: head[1], period: (head[2] || '').toLowerCase(), regions };
}

export async function fetchCoopQuotes(url) {
  const response = await fetch(url, { headers: PAGE_HEADERS, signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const quotes = parseCoopQuotes(await response.text());
  if (!quotes) throw new Error('cotações da cooperativa não encontradas na página');
  return quotes;
}
