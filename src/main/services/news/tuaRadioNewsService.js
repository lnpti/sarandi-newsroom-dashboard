import { stationConfig } from '../../stations/index.js';

// Notícias das rádios da rede Tua Rádio (tuaradio.com.br). O site não tem API
// nem RSS, então lê direto o HTML da página "Notícias" da emissora — sem serviço
// intermediário, sem chave e sem cota (antes usava o Firecrawl, que desligou a
// API v1 e tem limite de créditos por mês).

const ITEM_LIMIT = 15;
const TIMEOUT_MS = 20000;
const PAGE_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
  'Accept-Language': 'pt-BR,pt;q=0.9',
};

// Cada notícia é um <a href=".../noticias/{categoria}/DD-MM-YYYY/{slug}"> com um
// <article> dentro. A mesma notícia aparece em mais de um bloco (destaque,
// lista lateral, "mais lidas"), cada um com um pedaço das informações.
const ARTICLE_RE =
  /<a\s[^>]*href="(https:\/\/www\.tuaradio\.com\.br\/[^"]+\/noticias\/([a-z0-9-]+)\/(\d{2})-(\d{2})-(\d{4})\/[a-z0-9-]+)"[^>]*>([\s\S]*?)<\/a>/g;

const ENTITIES = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', ndash: '–', mdash: '—',
  lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', ordm: 'º', ordf: 'ª', deg: '°',
  aacute: 'á', agrave: 'à', acirc: 'â', atilde: 'ã', auml: 'ä', ccedil: 'ç', eacute: 'é', egrave: 'è',
  ecirc: 'ê', iacute: 'í', icirc: 'î', oacute: 'ó', ocirc: 'ô', otilde: 'õ', ouml: 'ö', uacute: 'ú',
  ucirc: 'û', uuml: 'ü', ntilde: 'ñ',
};

function decodeEntities(text) {
  return text.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (whole, code) => {
    if (code[0] === '#') {
      const n = code[1].toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : Number(code.slice(1));
      return Number.isFinite(n) ? String.fromCodePoint(n) : whole;
    }
    const value = ENTITIES[code.toLowerCase()];
    if (!value) return whole;
    // &Aacute; → Á (mesma letra, em maiúscula)
    return code[0] === code[0].toUpperCase() ? value.toUpperCase() : value;
  });
}

const clean = (html) => decodeEntities((html || '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const firstMatch = (html, re) => html.match(re)?.[1];

export function parseNewsPage(html) {
  const byUrl = new Map();

  for (const [, url, slug, dd, mm, yyyy, body] of html.matchAll(ARTICLE_RE)) {
    const isMainBlock = !/class="rank/.test(body);
    const item = byUrl.get(url) || {
      url,
      categoria: '',
      titulo: '',
      resumo: '',
      img: null,
      slug,
      day: `${yyyy}-${mm}-${dd}`,
      data: `${dd}/${mm}/${yyyy}`,
    };

    item.categoria ||= clean(firstMatch(body, /<h2[^>]*>([\s\S]*?)<\/h2>/));
    item.titulo ||= clean(firstMatch(body, /<h1[^>]*>([\s\S]*?)<\/h1>/));
    item.resumo ||= clean(firstMatch(body, /<p>([\s\S]*?)<\/p>/));

    // Fica com a foto grande dos blocos principais; a de "mais lidas" é miniatura.
    const img = firstMatch(body, /data-src="([^"]+)"/) || firstMatch(body, /background-image:\s*url\(([^)]+)\)/);
    if (img && (!item.img || (isMainBlock && item.thumb))) {
      item.img = decodeEntities(img);
      item.thumb = !isMainBlock;
    }

    byUrl.set(url, item);
  }

  return [...byUrl.values()]
    .filter((item) => item.titulo)
    .map((item) => ({
      id: item.url,
      categoria: item.categoria || 'Geral',
      titulo: item.titulo,
      resumo: item.resumo,
      data: item.data,
      datahora: `${item.day} 00:00`,
      url: item.url,
      img: item.img,
      audio: null,
    }))
    // Por data; dentro do mesmo dia fica a ordem do próprio site (destaque
    // primeiro) — a página não traz o horário de todas as notícias.
    .sort((a, b) => b.datahora.localeCompare(a.datahora))
    .slice(0, ITEM_LIMIT);
}

export async function fetchRadioNews() {
  const response = await fetch(stationConfig.NEWS.listingUrl, {
    headers: PAGE_HEADERS,
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error(`Falha ao abrir a página de notícias (HTTP ${response.status})`);
  }

  const items = parseNewsPage(await response.text());
  // Nenhuma notícia = o site mudou de formato ou devolveu outra coisa: vira erro
  // (o app mantém as últimas notícias boas) em vez de esvaziar a coluna.
  if (items.length === 0) {
    throw new Error('A página de notícias não trouxe nenhuma notícia reconhecível.');
  }
  return items;
}
