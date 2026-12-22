// Lista de deseos de Detalo (04 §3.12): la página que abre quien recibe el enlace. La lista viene en el fragmento
// (#l=<lengua>&v1=<base64url de JSON>), que el servidor nunca recibe. Cualquiera puede armar un enlace: todo se valida y
// se recorta aquí con los topes de la app (app-04/codigo/src/dominio/lista.ts), se escribe solo con textContent y los
// enlaces de tienda salen solo si son https, con su dominio a la vista. Sin recursos de fuera (CSP de lista.html).
// Debajo va el botón a la tienda (C-223). Sus enlaces están fijos en lista.html, con la campaña lista-web: no llevan nada de
// la lista ni de quien la abre. Aquí solo se escribe su texto y se esconde la tienda que no es de ese teléfono.
// Sin document (pruebas con vm) solo expone ListaDetalo.leer, ListaDetalo.dominio y ListaDetalo.tienda.
// Lo prueban .herramientas/listaDetalo.test.mjs y app-04/codigo/src/dominio/lista.test.ts.
(function (raiz) {
  'use strict';

  var LENGUAS = ['es', 'en', 'pt', 'ja', 'ko', 'zh-Hant', 'id', 'th', 'de', 'fr', 'it', 'nl', 'pl'];
  var TOPES = { deseos: 12, titulo: 40, nota: 80, nombre: 24, precio: 24, enlace: 150, fragmento: 8000 };
  var CORREO = 'brinditoapp.oficial+soporte@gmail.com';
  /** Controles (menos el salto de línea) y marcas de dirección: la app quita los mismos. */
  var CONTROL = /[\u0000-\u0008\u000B-\u001F\u007F-\u009F\u200E\u200F\u202A-\u202E\u2066-\u2069]/g;
  /** Lo que un enlace de tienda no puede traer: espacios, controles y marcas de dirección (la app pide lo mismo). */
  var NO_EN_ENLACE = /[\s\u0000-\u001F\u007F-\u009F\u200E\u200F\u202A-\u202E\u2066-\u2069]/;

  var TEXTOS = {
    es: {
      lista: function (n) { return 'Lista de deseos de ' + n; }, miLista: 'Mi lista de deseos', sinLista: 'Lista de deseos',
      aprox: function (x) { return 'aprox. ' + x; }, meImporta: 'Me importa mucho', verEn: function (d) { return 'Ver en ' + d; },
      aviso: 'Lista hecha con Detalo. No revisamos su contenido.', reportar: 'Reportar',
      asunto: 'Reportar una lista de Detalo', cuerpo: 'Quiero reportar esta lista:',
      error: 'No pudimos leer esta lista. Pide que te la manden otra vez.',
      hacer: 'Haz tu lista en Detalo', conocer: 'Conoce Detalo',
    },
    en: {
      lista: function (n) { return n + '’s wish list'; }, miLista: 'My wish list', sinLista: 'Wish list',
      aprox: function (x) { return 'about ' + x; }, meImporta: 'Really want this', verEn: function (d) { return 'View on ' + d; },
      aviso: 'List made with Detalo. We don’t review its content.', reportar: 'Report',
      asunto: 'Report a Detalo list', cuerpo: 'I want to report this list:',
      error: 'We couldn’t read this list. Ask them to send it again.',
      hacer: 'Make your list with Detalo', conocer: 'Discover Detalo',
    },
    pt: {
      lista: function (n) { return 'Lista de desejos de ' + n; }, miLista: 'Minha lista de desejos', sinLista: 'Lista de desejos',
      aprox: function (x) { return 'aprox. ' + x; }, meImporta: 'Quero muito', verEn: function (d) { return 'Ver em ' + d; },
      aviso: 'Lista feita com o Detalo. Não revisamos o conteúdo.', reportar: 'Denunciar',
      asunto: 'Denunciar uma lista do Detalo', cuerpo: 'Quero denunciar esta lista:',
      error: 'Não conseguimos ler esta lista. Peça para mandarem de novo.',
      hacer: 'Faça sua lista no Detalo', conocer: 'Conheça o Detalo',
    },
    ja: {
      lista: function (n) { return n + 'さんのほしいものリスト'; }, miLista: 'ほしいものリスト', sinLista: 'ほしいものリスト',
      aprox: function (x) { return '約' + x; }, meImporta: 'とてもほしい', verEn: function (d) { return d + 'で見る'; },
      aviso: 'Detaloで作ったリストです。内容は確認していません。', reportar: '報告する',
      asunto: 'Detaloのリストを報告', cuerpo: 'このリストを報告します：',
      error: 'このリストを読み込めませんでした。もう一度送ってもらってください。',
      hacer: 'Detaloでリストを作る', conocer: 'Detaloを見てみる',
    },
    ko: {
      lista: function (n) { return n + '님의 위시리스트'; }, miLista: '위시리스트', sinLista: '위시리스트',
      aprox: function (x) { return '약 ' + x; }, meImporta: '정말 갖고 싶어요', verEn: function (d) { return d + '에서 보기'; },
      aviso: 'Detalo로 만든 목록이에요. 내용은 확인하지 않아요.', reportar: '신고',
      asunto: 'Detalo 목록 신고', cuerpo: '이 목록을 신고합니다:',
      error: '이 목록을 읽을 수 없어요. 다시 보내 달라고 해 주세요.',
      hacer: 'Detalo에서 목록 만들기', conocer: 'Detalo 알아보기',
    },
    'zh-Hant': {
      lista: function (n) { return n + '的願望清單'; }, miLista: '我的願望清單', sinLista: '願望清單',
      aprox: function (x) { return '約 ' + x; }, meImporta: '真的很想要', verEn: function (d) { return '在 ' + d + ' 查看'; },
      aviso: '這份清單是用 Detalo 製作的。我們不審查內容。', reportar: '檢舉',
      asunto: '檢舉 Detalo 清單', cuerpo: '我要檢舉這份清單：',
      error: '無法讀取這份清單。請對方再傳一次。',
      hacer: '用 Detalo 建立你的清單', conocer: '認識 Detalo',
    },
    id: {
      lista: function (n) { return 'Daftar keinginan ' + n; }, miLista: 'Daftar keinginanku', sinLista: 'Daftar keinginan',
      aprox: function (x) { return 'sekitar ' + x; }, meImporta: 'Sangat mau ini', verEn: function (d) { return 'Lihat di ' + d; },
      aviso: 'Daftar ini dibuat dengan Detalo. Kami tidak memeriksa isinya.', reportar: 'Laporkan',
      asunto: 'Laporkan daftar Detalo', cuerpo: 'Saya ingin melaporkan daftar ini:',
      error: 'Daftar ini tidak bisa dibaca. Minta dikirim ulang.',
      hacer: 'Buat daftarmu di Detalo', conocer: 'Kenali Detalo',
    },
    th: {
      lista: function (n) { return 'รายการของที่อยากได้ของ ' + n; }, miLista: 'รายการของที่อยากได้', sinLista: 'รายการของที่อยากได้',
      aprox: function (x) { return 'ประมาณ ' + x; }, meImporta: 'อยากได้มาก', verEn: function (d) { return 'ดูที่ ' + d; },
      aviso: 'รายการนี้สร้างด้วย Detalo เราไม่ได้ตรวจสอบเนื้อหา', reportar: 'รายงาน',
      asunto: 'รายงานรายการจาก Detalo', cuerpo: 'ต้องการรายงานรายการนี้:',
      error: 'อ่านรายการนี้ไม่ได้ ขอให้ส่งมาใหม่อีกครั้ง',
      hacer: 'สร้างรายการของคุณใน Detalo', conocer: 'รู้จัก Detalo',
    },
    de: {
      lista: function (n) { return 'Wunschliste von ' + n; }, miLista: 'Meine Wunschliste', sinLista: 'Wunschliste',
      aprox: function (x) { return 'etwa ' + x; }, meImporta: 'Wünsche ich mir sehr', verEn: function (d) { return 'Auf ' + d + ' ansehen'; },
      aviso: 'Liste erstellt mit Detalo. Wir prüfen ihren Inhalt nicht.', reportar: 'Melden',
      asunto: 'Eine Detalo-Liste melden', cuerpo: 'Ich möchte diese Liste melden:',
      error: 'Diese Liste konnte nicht gelesen werden. Lass sie dir bitte noch einmal schicken.',
      hacer: 'Erstelle deine Liste mit Detalo', conocer: 'Detalo kennenlernen',
    },
    fr: {
      lista: function (n) { return 'Liste d’envies ' + (/^[aeiouyàâäéèêëîïôöùûüœæ]/i.test(n) ? 'd’' : 'de ') + n; }, miLista: 'Ma liste d’envies', sinLista: 'Liste d’envies',
      aprox: function (x) { return 'environ ' + x; }, meImporta: 'J’en ai vraiment envie', verEn: function (d) { return 'Voir sur ' + d; },
      aviso: 'Liste faite avec Detalo. Nous ne vérifions pas son contenu.', reportar: 'Signaler',
      asunto: 'Signaler une liste Detalo', cuerpo: 'Je veux signaler cette liste :',
      error: 'Impossible de lire cette liste. Demande qu’on te la renvoie.',
      hacer: 'Fais ta liste avec Detalo', conocer: 'Découvrir Detalo',
    },
    it: {
      lista: function (n) { return 'Lista dei desideri di ' + n; }, miLista: 'La mia lista dei desideri', sinLista: 'Lista dei desideri',
      aprox: function (x) { return 'circa ' + x; }, meImporta: 'Lo voglio davvero', verEn: function (d) { return 'Vedi su ' + d; },
      aviso: 'Lista creata con Detalo. Non controlliamo il suo contenuto.', reportar: 'Segnala',
      asunto: 'Segnala una lista di Detalo', cuerpo: 'Voglio segnalare questa lista:',
      error: 'Non riusciamo a leggere questa lista. Chiedi di rimandartela.',
      hacer: 'Crea la tua lista con Detalo', conocer: 'Scopri Detalo',
    },
    nl: {
      lista: function (n) { return 'Verlanglijstje van ' + n; }, miLista: 'Mijn verlanglijstje', sinLista: 'Verlanglijstje',
      aprox: function (x) { return 'ongeveer ' + x; }, meImporta: 'Wil ik echt', verEn: function (d) { return 'Bekijk op ' + d; },
      aviso: 'Lijst gemaakt met Detalo. Wij controleren de inhoud niet.', reportar: 'Melden',
      asunto: 'Een Detalo-lijst melden', cuerpo: 'Ik wil deze lijst melden:',
      error: 'Deze lijst kan niet worden gelezen. Vraag of ze hem opnieuw sturen.',
      hacer: 'Maak je lijst met Detalo', conocer: 'Ontdek Detalo',
    },
    pl: {
      lista: function (n) { return 'Lista życzeń: ' + n; }, miLista: 'Moja lista życzeń', sinLista: 'Lista życzeń',
      aprox: function (x) { return 'ok. ' + x; }, meImporta: 'Naprawdę tego chcę', verEn: function (d) { return 'Zobacz na ' + d; },
      aviso: 'Lista zrobiona w Detalo. Nie sprawdzamy jej treści.', reportar: 'Zgłoś',
      asunto: 'Zgłoszenie listy z Detalo', cuerpo: 'Chcę zgłosić tę listę:',
      error: 'Nie udało się odczytać tej listy. Poproś o ponowne wysłanie.',
      hacer: 'Zrób swoją listę w Detalo', conocer: 'Poznaj Detalo',
    },
  };
  /** El atributo lang de cada lengua (el portugués es de Brasil). */
  var LANG = { pt: 'pt-BR' };

  function esObjeto(x) { return x !== null && typeof x === 'object' && !Array.isArray(x); }

  /** Como lenguaDeEtiqueta del núcleo: de-AT es de; zh solo como chino tradicional (Hant, TW, HK, MO); in es id. */
  function lenguaDeEtiqueta(etiqueta) {
    var partes = String(etiqueta || '').toLowerCase().split(/[-_]/).filter(Boolean);
    var base = partes[0];
    if (['es', 'en', 'pt', 'ja', 'ko', 'th', 'de', 'fr', 'it', 'nl', 'pl'].indexOf(base) >= 0) return base;
    if (base === 'id' || base === 'in') return 'id';
    if (base !== 'zh') return null;
    var escritura = partes.filter(function (p) { return p.length === 4; })[0];
    if (escritura) return escritura === 'hant' ? 'zh-Hant' : null;
    return partes.some(function (p) { return p === 'tw' || p === 'hk' || p === 'mo'; }) ? 'zh-Hant' : null;
  }

  /** La primera lengua del navegador que tengamos; si ninguna, inglés. */
  function lenguaDelNavegador() {
    var nav = raiz.navigator;
    var lista = [];
    if (nav && nav.languages && nav.languages.length) lista = Array.prototype.slice.call(nav.languages);
    if (nav && nav.language) lista.push(nav.language);
    for (var i = 0; i < lista.length; i++) {
      var l = lenguaDeEtiqueta(lista[i]);
      if (l) return l;
    }
    return 'en';
  }

  /** Los pares del fragmento; el primero de cada nombre manda. Uno enorme no se lee. */
  function parametros(hash) {
    var p = Object.create(null);
    var h = String(hash || '');
    if (h.charAt(0) === '#') h = h.slice(1);
    if (h.length > TOPES.fragmento) return null;
    h.split('&').forEach(function (par) {
      var i = par.indexOf('=');
      if (i <= 0) return;
      var k = par.slice(0, i);
      if (!(k in p)) p[k] = par.slice(i + 1);
    });
    return p;
  }

  function lenguaDe(p) {
    var l = p && typeof p.l === 'string' ? p.l.toLowerCase() : '';
    for (var i = 0; i < LENGUAS.length; i++) if (LENGUAS[i].toLowerCase() === l) return LENGUAS[i];
    return lenguaDelNavegador();
  }

  /** base64url sin relleno → texto UTF-8 válido, o null. */
  function decodificar(v) {
    if (typeof v !== 'string' || !v || !/^[A-Za-z0-9_-]+$/.test(v) || v.length % 4 === 1) return null;
    var b64 = v.replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    try {
      var binario = atob(b64);
      var bytes = new Uint8Array(binario.length);
      for (var i = 0; i < binario.length; i++) bytes[i] = binario.charCodeAt(i);
      return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    } catch (e) {
      return null;
    }
  }

  /** Sin controles ni marcas de dirección, saltos solo si es nota, sin espacios en las puntas y hasta `max` letras. */
  function texto(v, max, multilinea) {
    if (typeof v !== 'string') return '';
    var s = v.replace(/\r\n?/g, '\n').replace(/\t/g, ' ').replace(CONTROL, '');
    if (!multilinea) s = s.replace(/\n/g, ' ');
    return Array.from(s.trim()).slice(0, max).join('').trim();
  }

  /** El dominio que se muestra (sin www.), o null si el enlace no es https, trae usuario o no tiene un dominio con punto. */
  function dominio(url) {
    if (typeof url !== 'string') return null;
    var u;
    try { u = new URL(url); } catch (e) { return null; }
    if (u.protocol !== 'https:' || u.username || u.password) return null;
    var host = u.hostname.toLowerCase().replace(/\.$/, '');
    if (!host || host.indexOf('.') < 0 || host.charAt(0) === '[' || /^[\d.]+$/.test(host)) return null;
    return host.replace(/^www\./, '');
  }

  /** Un enlace de tienda que se puede tocar: https, hasta 150, sin espacios, controles ni marcas, y con dominio. */
  function enlaceSeguro(v) {
    if (typeof v !== 'string' || v.length > TOPES.enlace || !/^https:\/\//i.test(v) || NO_EN_ENLACE.test(v)) return null;
    return dominio(v) ? v : null;
  }

  function limpiarDeseo(x) {
    if (!esObjeto(x)) return null;
    var t = texto(x.t, TOPES.titulo, false);
    if (!t) return null;
    var d = { t: t };
    var p = texto(x.p, TOPES.precio, false);
    if (p) d.p = p;
    if (x.m === 1) d.m = 1;
    var n = texto(x.n, TOPES.nota, true);
    if (n) d.n = n;
    var e = enlaceSeguro(x.e);
    if (e) d.e = e;
    return d;
  }

  /** La lista del fragmento, ya limpia: lengua (la de l o la del navegador), nombre y hasta 12 deseos. null si no se lee. */
  function leer(hash) {
    var p = parametros(hash);
    if (!p) return null;
    var json = decodificar(p.v1);
    if (json === null) return null;
    var datos;
    try { datos = JSON.parse(json); } catch (e) { return null; }
    if (!esObjeto(datos) || !Array.isArray(datos.d)) return null;
    var deseos = [];
    for (var i = 0; i < datos.d.length && deseos.length < TOPES.deseos; i++) {
      var d = limpiarDeseo(datos.d[i]);
      if (d) deseos.push(d);
    }
    if (!deseos.length) return null;
    return { lengua: lenguaDe(p), nombre: texto(datos.n, TOPES.nombre, false), deseos: deseos };
  }

  /** La tienda del aparato: 'apple', 'play' o '' (las dos). Un iPad se presenta como Mac, pero con pantalla táctil. */
  function tienda(nav) {
    var agente = String((nav && nav.userAgent) || '');
    if (/iPhone|iPad|iPod/.test(agente) || (/Macintosh/.test(agente) && nav.maxTouchPoints > 1)) return 'apple';
    return /Android/.test(agente) ? 'play' : '';
  }

  raiz.ListaDetalo = Object.freeze({ leer: leer, dominio: dominio, tienda: tienda });

  if (typeof raiz.document === 'undefined') return;
  var documento = raiz.document;

  function elemento(etiqueta, clase, contenido) {
    var n = documento.createElement(etiqueta);
    if (clase) n.className = clase;
    if (contenido !== undefined) n.textContent = contenido;
    return n;
  }

  function vaciar(n) { while (n.firstChild) n.removeChild(n.firstChild); }

  /** En un teléfono, un solo botón con la frase; en otro equipo, la frase y las dos tiendas. */
  function pintarTiendas(frase) {
    var texto = documento.getElementById('hacer-texto');
    var apple = documento.getElementById('apple');
    var play = documento.getElementById('play');
    // Con la página de antes todavía guardada en el navegador no hay botón: la lista abre igual.
    if (!texto || !apple || !play) return;
    var cual = tienda(raiz.navigator);
    texto.textContent = frase;
    texto.hidden = cual !== '';
    apple.textContent = cual === 'apple' ? frase : 'App Store';
    play.textContent = cual === 'play' ? frase : 'Google Play';
    apple.hidden = cual === 'play';
    play.hidden = cual === 'apple';
  }

  function pintar() {
    var hash = raiz.location ? raiz.location.hash : '';
    var datos = leer(hash);
    var lengua = datos ? datos.lengua : lenguaDe(parametros(hash));
    var t = TEXTOS[lengua];
    documento.documentElement.setAttribute('lang', LANG[lengua] || lengua);
    var titulo = documento.getElementById('titulo');
    var lista = documento.getElementById('deseos');
    var error = documento.getElementById('error');
    var aviso = documento.getElementById('aviso');
    var reportar = documento.getElementById('reportar');
    vaciar(lista);
    aviso.textContent = t.aviso;
    reportar.textContent = t.reportar;
    var enlace = raiz.location ? String(raiz.location.href) : '';
    reportar.setAttribute('href', 'mailto:' + CORREO + '?subject=' + encodeURIComponent(t.asunto) + '&body=' + encodeURIComponent(t.cuerpo + '\n\n' + enlace));
    pintarTiendas(datos ? t.hacer : t.conocer);
    if (!datos) {
      titulo.textContent = t.sinLista;
      error.textContent = t.error;
      error.hidden = false;
      documento.title = t.sinLista + ' · Detalo';
      return;
    }
    error.hidden = true;
    titulo.textContent = datos.nombre ? t.lista(datos.nombre) : t.miLista;
    documento.title = titulo.textContent + ' · Detalo';
    datos.deseos.forEach(function (d) {
      var li = elemento('li');
      li.appendChild(elemento('p', 'deseo-titulo', d.t));
      var dato = [];
      if (d.p) dato.push(t.aprox(d.p));
      if (d.m) dato.push(t.meImporta);
      if (dato.length) li.appendChild(elemento('p', 'deseo-dato', dato.join(' · ')));
      if (d.n) li.appendChild(elemento('p', 'deseo-nota', d.n));
      var dom = d.e ? dominio(d.e) : null;
      if (dom) {
        var a = elemento('a', '', t.verEn(dom));
        a.setAttribute('href', d.e);
        a.setAttribute('rel', 'noopener noreferrer nofollow');
        var p = elemento('p', 'deseo-enlace');
        p.appendChild(a);
        li.appendChild(p);
      }
      lista.appendChild(li);
    });
  }

  pintar();
  if (typeof raiz.addEventListener === 'function') raiz.addEventListener('hashchange', pintar);
})(typeof globalThis !== 'undefined' ? globalThis : this);
