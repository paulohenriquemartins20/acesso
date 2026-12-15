/* JaCut — service worker (notificações push do barbeiro)
   Coloque este arquivo na RAIZ do site, no mesmo lugar do index.html (jacut.com.br/sw.js).
   Coloque também icon-192.png e badge-96.png na raiz. */

const VERSAO = "jacut-sw-v2";
const ICONE = "/icon-192.png";   // colorido (azul + J)
const BADGE = "/badge-96.png";   // só branco, fundo transparente (ícone pequeno da barra de status)
const ABRIR = "/";               // o barbeiro logado cai direto no painel

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

/* lê o que o servidor mandou; se vier vazio ou fora do padrão, usa um texto bonito */
function lerDados(event) {
  let d = {};
  try { d = event.data ? event.data.json() : {}; }
  catch (e) { try { d = { body: event.data.text() }; } catch (x) { d = {}; } }
  return d && typeof d === "object" ? d : {};
}

self.addEventListener("push", event => {
  const d = lerDados(event);
  const cliente = d.cliente || d.nome;
  const quando = [d.data, d.hora].filter(Boolean).join(" às ");
  const servico = d.servico || d.tipo_corte;

  // título curto e direto
  const titulo = d.title || d.titulo || "✂️ Novo agendamento";

  // corpo em linhas (aparece completo quando a notificação é expandida)
  let corpo = d.body || d.corpo || d.mensagem;
  if (!corpo) {
    const linhas = [];
    if (cliente) linhas.push("👤 " + cliente);
    if (servico) linhas.push("💈 " + servico);
    if (quando) linhas.push("🕒 " + quando);
    corpo = linhas.length ? linhas.join("\n") : "Você recebeu um novo corte na agenda. Toque para conferir.";
  }

  const opcoes = {
    body: corpo,
    icon: d.icon || ICONE,
    badge: BADGE,
    image: d.image || undefined,          // imagem grande opcional (banner)
    tag: d.tag || "jacut-agendamento",    // agrupa; combinado com renotify, toca de novo a cada pedido
    renotify: true,
    timestamp: Date.now(),
    vibrate: [120, 60, 120],
    requireInteraction: false,
    lang: "pt-BR",
    dir: "ltr",
    actions: [
      { action: "abrir", title: "📋 Ver agenda" },
      { action: "fechar", title: "Dispensar" }
    ],
    data: { url: d.url || ABRIR }
  };

  event.waitUntil(self.registration.showNotification(titulo, opcoes));
});

self.addEventListener("notificationclick", event => {
  event.notification.close();
  if (event.action === "fechar") return;

  const alvo = new URL((event.notification.data && event.notification.data.url) || ABRIR, self.location.origin).href;
  event.waitUntil((async () => {
    const abas = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const aba of abas) {
      if (new URL(aba.url).origin === self.location.origin && "focus" in aba) {
        await aba.focus();
        if ("navigate" in aba) { try { await aba.navigate(alvo); } catch (e) {} }
        return;
      }
    }
    await self.clients.openWindow(alvo);
  })());
});
