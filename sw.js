const CACHE_NAME = 'rota-ativa-v1';
const ARQUIVOS_BASE = [
  './',
  './index.html',
  './manifest.json'
];

// Instala e guarda o essencial (o visual do app) na memória do celular
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ARQUIVOS_BASE))
  );
  self.skipWaiting();
});

// Limpa versões antigas quando você atualizar o CACHE_NAME (ex.: para v2)
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((chaves) =>
      Promise.all(
        chaves
          .filter((chave) => chave !== CACHE_NAME)
          .map((chave) => caches.delete(chave))
      )
    )
  );
  self.clients.claim();
});

// Estratégia "Rede primeiro":
// - Chamadas para o Google Apps Script (/exec) sempre vão direto à internet (ranking/ADM sempre frescos)
// - Para o resto, tenta internet primeiro; se estiver sem sinal, abre a cópia salva no celular
self.addEventListener('fetch', (event) => {
  const url = event.request.url;

  if (event.request.method !== 'GET' || url.includes('script.google.com') || url.includes('script.googleusercontent.com')) {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((resposta) => {
        const copia = resposta.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copia));
        return resposta;
      })
      .catch(() => caches.match(event.request))
  );
});
