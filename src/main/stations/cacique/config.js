export const STATION_SLUG = 'cacique';
export const RADIO_NAME = 'Tua Rádio Cacique';

// Canais de atualização automática — GitHub Releases primeiro; se o GitHub
// estiver inacessível (rede que bloqueia), cai pro espelho no Cloudflare R2
// (publicado por scripts/publish-cloudflare.mjs). Mesmos valores do
// electron-builder.config.js.
export const UPDATE_FEEDS = {
  github: { owner: 'lnpti', repo: 'tua-radio-cacique-dashboard' },
  r2: 'https://pub-8060abbe70084968817647c74ce4ffbc.r2.dev/playnews-cacique',
};

// Servidor Icecast da plataforma Sintonizar — JSON público de status.
// icestats.source presente = online (source.listeners = ouvintes atuais).
export const STREAM_STATUS = {
  type: 'icecast',
  url: 'https://painel.sintonizar.tv.br:10092/status-json.xsl',
};

// Site da rede (tuaradio.com.br) não tem API nem RSS — o app lê direto o HTML
// da página de notícias da emissora (services/news/tuaRadioNewsService.js).
export const NEWS = {
  type: 'tuaradio',
  listingUrl: 'https://www.tuaradio.com.br/Tua-Radio-Cacique/noticias',
};

// Lagoa Vermelha - RS (cidade da rádio)
export const CITY_LABEL = 'Lagoa Vermelha';
export const WEATHER_LAT = -28.209221;
export const WEATHER_LON = -51.525609;
export const WEATHER_ALERT_CITY_MATCH = 'Lagoa Vermelha - RS';

// Cidades onde a Tua Rádio Cacique tem sinal/retransmissão — mostradas como
// temperaturas extras no slide de clima do Modo TV.
export const DEFAULT_WEATHER_EXTRA_CITIES = [
  { label: 'Vacaria', lat: -28.51222, lon: -50.93389 },
  { label: 'Garibaldi', lat: -29.25611, lon: -51.53361 },
  { label: 'Caxias do Sul', lat: -29.16806, lon: -51.17944 },
  { label: 'Veranópolis', lat: -28.93611, lon: -51.54944 },
  { label: 'Marau', lat: -28.44917, lon: -52.2 },
  { label: 'Soledade', lat: -28.81833, lon: -52.51028 },
];

export const FOOTBALL_TEAMS = [
  { key: 'gremio', name: 'Grêmio', espnId: '6273' },
  { key: 'inter', name: 'Internacional', espnId: '1936' },
];

// Sem feed do Google Alertas cadastrado ainda — configurável pela tela de
// Configurações depois que alguém criar o alerta pra região de Lagoa Vermelha.
export const DEFAULT_REGIONAL_RSS_URLS = [];

// Portal que não deve aparecer nas notícias da região desta estação.
export const DEFAULT_REGIONAL_BLOCKED_DOMAINS = ['lagoafm.com.br'];

export const DEFAULT_YOUTUBE_URL = 'https://www.youtube.com/tuaradiocacique';

// Azul extraído de tuaradio.com.br — placeholder até termos a logo oficial.
export const ACCENT = '#003B99';
