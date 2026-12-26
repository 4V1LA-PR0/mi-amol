/* ===== PON AQUÍ TUS ARCHIVOS ===== */
const ARCHIVOS = {
  fondo1: "fondo1.jpeg", // Bosque de los michis
  fondo2: "fondo2.jpeg", // Jardín eterno
  fondo3: "fondo3.jpeg", // Playa de medianoche
  fondo4: "fondo4.jpeg", // Castillo
  fondo5: "fondo5.jpeg", // Galaxia del amor
  arbusto: "arbusto.png",
  flores: "flores.png", // Jardín eterno
  cofreCerrado: "cofre_cerrado.png", // Castillo
  cofreAbierto: "cofre_abierto.png", // Castillo
  luna: "luna.png", // Galaxia del amor
  cometa: "cometa.png", // Galaxia del amor
  personaje: "fernanda.png",
  gato: "lumi.png",
  musica: "musica.mp3",
};

/* ===== 1. TU CARTA ===== */
// Escribe aquí tu carta, entre las comillas invertidas
const CARTA = `Feliz Navidad, mi niña hermosa 🫶🏻🌷:

Espero que hayas tenido una noche preciosa y que tu fin de año sea tan bonito como tú. Quiero que sepas que esta ha sido una de las Navidades más especiales de mi vida, porque, aunque estés lejos, tú estuviste presente en cada parte de ella. Me enseñaste que el amor no necesita abrazos, besos ni tenerse cerca para sentirse inmenso; porque yo te amo incluso a través de miles de kilómetros.💜

Me duele saber que ya no podré hablar contigo como quisiera, que no podré estar contigo en estos días, pero ni la distancia ni el silencio van a cambiar lo muchísimo que te amo.💜🌷

Gracias por ser mi niña, mi amor y una de las partes más bonitas de mi vida. Te amo demasiado, Azuri. Feliz Navidad, mi amor. 💜🐢
Con todo mi amor.`;

/* ===== 2. NIVELES Y ACERTIJOS ===== */
const $ = (id) => document.getElementById(id),
  g = $("c").getContext("2d"),
  ov = $("ov");
const N = [
  [
    "El bosque de los michis",
    "Busca 8 gatitos escondidos entre los arbustos.",
    "#24134a",
    "#35205f",
  ],
  ["El jardín eterno", "Recoge 14 tulipanes morados.", "#3b2168", "#53338a"],
  [
    "La playa de medianoche",
    "Atrapa 10 estrellas que caen sobre las olas.",
    "#17134a",
    "#3b2a7a",
  ],
  [
    "El castillo de la gatita traviesa",
    "Abre 3 cofres resolviendo sus acertijos.",
    "#2a1238",
    "#46215a",
  ],
  [
    "La galaxia del amor",
    "Reúne 8 luces para descubrir la estrella final.",
    "#0d0524",
    "#2b0f52",
  ],
];
const Q = [
  [
    "Si me nombras, desaparezco. ¿Qué soy?",
    ["La sombra", "El silencio", "Un sueño", "El eco"],
    1,
  ],
  [
    "Un padre tiene 4 hijas y cada hija tiene 1 hermano. ¿Cuántos hijos tiene en total?",
    ["8", "6", "5", "4"],
    2,
  ],
  [
    "Vas en una carrera y pasas al segundo. ¿En qué lugar quedas?",
    ["Primero", "Segundo", "Tercero", "Último"],
    1,
  ],
];

/* ===== DIFICULTAD ===== */
const TIEMPOS = [30, 22, 45, 30, 32]; // segundos de cada nivel; súbelos si es muy difícil
const CASTIGO = 8; // segundos que se pierden al fallar un acertijo
const VELOCIDAD_LUCES = 45; // movimiento de las luces de la galaxia
let tiempo = 0;

function moverLuces() {
  if (L !== 4) return;
  for (const o of items) {
    if (o.got || o.last) continue;
    o.x0 = o.x0 || o.x;
    o.x = Math.max(
      20,
      Math.min(340, o.x0 + Math.sin((T * VELOCIDAD_LUCES) / 30 + o.ph) * 45),
    );
  }
}

function reloj(dt) {
  if (need().every((o) => o.got)) return;
  tiempo -= dt;
  hud();
  if (tiempo <= 0)
    show("<h1>Se acabó el tiempo</h1><p>Lumi confía en ti. ¡Otra vez! 💜</p>", [
      ["Reintentar", () => start(L)],
    ]);
}

/* ===== 3. IMÁGENES Y MÚSICA ===== */
// Tus archivos: si alguno falta, se usa el dibujo original
const img = (n) => {
    const i = new Image();
    i.src = n;
    return i;
  },
  ok = (i) => i.complete && i.naturalWidth > 0;
const FONDOS = [1, 2, 3, 4, 5].map((n) => img(ARCHIVOS["fondo" + n]));
const ARBUSTO = img(ARCHIVOS.arbusto);
const FLORES = img(ARCHIVOS.flores);
const COFRE_CERRADO = img(ARCHIVOS.cofreCerrado);
const COFRE_ABIERTO = img(ARCHIVOS.cofreAbierto);
const LUNA = img(ARCHIVOS.luna);
const COMETA = img(ARCHIVOS.cometa);
const YO = img(ARCHIVOS.personaje),
  GATO = img(ARCHIVOS.gato);
const musica = new Audio(ARCHIVOS.musica);
musica.loop = true;
document.addEventListener("click", () => musica.play().catch(() => {}));
function pinta(i, x, y, w, h, f = Math.min) {
  const k = f(w / i.width, h / i.height);
  g.drawImage(
    i,
    x - (i.width * k) / 2,
    y - (i.height * k) / 2,
    i.width * k,
    i.height * k,
  );
}

/* ===== 4. PANTALLAS Y NIVELES ===== */
let L = 0,
  items = [],
  p,
  cat,
  goal,
  keys = {},
  T = 0,
  busy = true,
  msg = "";

function show(h, btns) {
  busy = true;
  goal = null;
  keys = {};
  ov.hidden = false;
  ov.innerHTML = "<div>" + h + "</div>";
  btns.forEach(([t, f]) => {
    const b = document.createElement("button");
    b.textContent = t;
    b.onclick = f;
    ov.firstChild.append(b);
  });
}
function play() {
  ov.hidden = true;
  busy = false;
}
function spot() {
  let x,
    y,
    i = 0;
  do {
    x = 35 + Math.random() * 290;
    y = 50 + Math.random() * 390;
  } while (++i < 300 && items.some((o) => Math.hypot(o.x - x, o.y - y) < 65));
  return { x, y, ph: Math.random() * 7 };
}
function start(n) {
  L = n;
  items = [];
  p = { x: 180, y: 500 };
  cat = { x: 150, y: 510 };
  const add = (c, extra) => {
    for (let i = 0; i < c; i++) items.push({ ...spot(), ...extra });
  };
  if (n == 0) {
    add(8, { cat: 1 });
    add(8, {});
  }
  if (n == 1) add(14);
  if (n == 2) add(10);
  if (n == 3)
    items = [
      [80, 150],
      [280, 240],
      [120, 360],
    ].map(([x, y], i) => ({ x, y, q: i }));
  if (n == 4) add(8);
  tiempo = TIEMPOS[n];
  hud();
  show(
    `<h1>${N[n][0]}</h1><p>${N[n][1]}</p><p>Toca y arrastra para caminar, o usa las flechas.</p>`,
    [["Explorar", play]],
  );
}
function need() {
  return items.filter((o) => (L ? !o.last : o.cat));
}
function hud() {
  const a = need();
  $("hud").innerHTML =
    `<b>${N[L][0]}</b>Nivel ${L + 1} de 5: ${a.filter((o) => o.got).length}/${a.length} · ⏳ ${Math.max(0, Math.ceil(tiempo))}s ${msg}`;
}
function done() {
  if (L < 4)
    show(
      `<h1>¡Nivel completado!</h1><p>Lumi ronronea: la estrella brilla un poco más.</p>`,
      [["Siguiente nivel", () => start(L + 1)]],
    );
}

/* ===== 5. REGLAS DEL JUEGO ===== */
function riddle(o) {
  const [q, a, ok] = Q[o.q];
  show(
    `<h1>Acertijo</h1><p>${q}</p><p id="no" role="status"></p>`,
    a.map((t, i) => [
      t,
      () => {
        if (i != ok) {
          tiempo -= CASTIGO;
          hud();
          $("no").textContent = "Casi. Pierdes unos segundos 💜";
          return;
        }
        o.got = 1;
        hud();
        play();
        if (items.every((x) => x.got)) setTimeout(done, 1000); // deja ver el cofre
      },
    ]),
  );
}

function touch(o) {
  if (L == 3) {
    p.y += 45;
    riddle(o);
    return;
  }
  if (o.last) {
    show(
      `<h1>El secreto de la estrella final</h1><p>No cayó por accidente. Bajó a buscar la luz más bonita del universo… y era la de Fernanda.</p>`,
      [["Devolverla al cielo", ending]],
    );
    return;
  }
  o.got = 1;
  hud();
  if (need().every((x) => x.got)) {
    if (L == 4) {
      items.push({ x: 180, y: 90, last: 1, ph: 0 });
      msg = "· ¡Apareció la estrella final!";
      hud();
      msg = "";
    } else done();
  }
}

/* ===== 6. FINAL Y CARTA ===== */
function ending() {
  show(
    '<h1>Cargando una sorpresa…</h1><div class="bar"><i id="b"></i></div><p>Lumi está llevando la estrella a casa 🐈‍⬛</p>',
    [],
  );
  setTimeout(() => ($("b").style.width = "100%"), 50);
  setTimeout(
    () =>
      show(
        "<h1>Fernanda, has ganado el juego 💜</h1><p>Hay una carta esperándote.</p>",
        [["Abrir la carta ✍️", letter]],
      ),
    3400,
  );
}
function letter() {
  show('<div class="carta"></div>', [["Jugar de nuevo", () => start(0)]]);
  ov.querySelector(".carta").textContent = CARTA;
}

/* ===== 7. DIBUJOS ===== */
function circ(x, y, r, c) {
  g.fillStyle = c;
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.fill();
}
function poly(c, ...v) {
  g.fillStyle = c;
  g.beginPath();
  v.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.fill();
}
function star(x, y, r, c) {
  poly(
    c,
    ...Array.from({ length: 10 }, (_, i) => {
      const a = (i * Math.PI) / 5 - Math.PI / 2,
        d = i % 2 ? r / 2 : r;
      return [x + Math.cos(a) * d, y + Math.sin(a) * d];
    }),
  );
}
function kitty(x, y) {
  circ(x, y + 9, 9, "#08030f");
  circ(x, y - 2, 9, "#08030f");
  poly("#08030f", [x - 9, y - 4], [x - 8, y - 17], [x - 1, y - 10]);
  poly("#08030f", [x + 9, y - 4], [x + 8, y - 17], [x + 1, y - 10]);
  circ(x - 3, y - 3, 2, "#ffe14d");
  circ(x + 3, y - 3, 2, "#ffe14d");
}
function girl(x, y) {
  circ(x, y - 10, 13, "#4a2418");
  poly("#c59bff", [x, y - 6], [x - 12, y + 18], [x + 12, y + 18]);
  circ(x, y - 9, 9, "#f2c29b");
  circ(x - 3, y - 9, 1.5, "#222");
  circ(x + 3, y - 9, 1.5, "#222");
  poly("#4a2418", [x - 10, y - 12], [x, y - 23], [x + 10, y - 12]);
}

/* Estrellas que caen en la playa */
const VELOCIDAD_ESTRELLAS = 150; // más alto = caen más rápido

function caerEstrellas(dt) {
  if (L !== 2) return;
  for (const o of items) {
    if (o.got) continue;
    o.fin = o.fin || 300 + Math.random() * 220; // altura donde desaparece
    o.y += VELOCIDAD_ESTRELLAS * dt;
    if (o.y > o.fin) {
      o.x = 25 + Math.random() * 310;
      o.y = -20;
      o.fin = 300 + Math.random() * 220;
    }
  }
}

/* Adornos de la galaxia: lunas y cometa */
const CADA_CUANTO_COMETA = 3; // segundos

function adornosGalaxia() {
  if (L !== 4) return;
  // Tu luna: posición y tamaño
  const LUNA_X = 70;
  const LUNA_Y = 90;
  const LUNA_TAMANO = 90;
  if (ok(LUNA)) pinta(LUNA, LUNA_X, LUNA_Y, LUNA_TAMANO, LUNA_TAMANO);
  else circ(LUNA_X, LUNA_Y, LUNA_TAMANO / 2, "#fbeec1");
  // El cometa cruza el cielo durante 1.5 segundos
  const paso = (T % CADA_CUANTO_COMETA) / 1.5;
  if (paso > 1) return;
  const x = 420 - paso * 480;
  const y = 40 + paso * 260;
  if (ok(COMETA)) pinta(COMETA, x, y, 60, 30);
  else {
    poly("#d9a6ff88", [x, y - 7], [x + 90, y - 50], [x, y + 7]);
    circ(x, y, 8, "#ffffff");
  }
}

function item(o) {
  const { x, y } = o;
  if (o.last) {
    circ(x, y, 30 + 4 * Math.sin(T * 4), "#ffe79a33");
    star(x, y, 24, "#ffe79a");
  } else if (L == 0) {
    if (o.got && o.cat) {
      kitty(x, y);
      return;
    }
    // Se sacude cuando Fernanda está cerca
    const cerca = Math.hypot(p.x - o.x, p.y - o.y) < 70;
    const s = cerca ? Math.sin(T * 40) * 4 : 0;
    if (ok(ARBUSTO)) pinta(ARBUSTO, x + s, y, 60, 50);
    else
      [
        [-13, 5],
        [13, 5],
        [0, -6],
      ].forEach(([a, b]) => circ(x + a + s, y + b, 17, "#6b3fa0"));
    if (o.cat && Math.sin(T * 2 + o.ph) > 0.6) {
      circ(x - 4, y, 2, "#ffe14d");
      circ(x + 4, y, 2, "#ffe14d");
    }
  } else if (L == 1) {
    if (o.got) return;
    if (ok(FLORES)) {
      pinta(FLORES, x, y, 36, 44);
      return;
    }
    g.fillStyle = "#63c98a";
    g.fillRect(x - 2, y, 4, 20);
    poly(
      "#d6a2ff",
      [x - 10, y - 12],
      [x - 5, y - 3],
      [x, y - 13],
      [x + 5, y - 3],
      [x + 10, y - 12],
      [x + 7, y + 4],
      [x - 7, y + 4],
    );
  } else if (L == 3) {
    const cofre = o.got ? COFRE_ABIERTO : COFRE_CERRADO;
    if (ok(cofre)) {
      pinta(cofre, x, y + 8, 40, 64);
      return;
    }
    g.fillStyle = o.got ? "#ffe79a" : "#8a4b9f";
    g.fillRect(x - 20, y - 10, 40, 24);
    g.fillStyle = "#c59bff";
    g.fillRect(x - 22, y - (o.got ? 24 : 16), 44, 9);
    circ(x, y, 4, "#24083f");
  } else if (!o.got) star(x, y, 13, L == 4 ? "#ff9be0" : "#ffe79a");
}

function scene() {
  if (ok(FONDOS[L])) {
    pinta(FONDOS[L], 180, 270, 360, 540, Math.max);
    return;
  }
  g.fillStyle = N[L][2];
  g.fillRect(0, 0, 360, 540);
  for (let i = 0; i < 60; i++) {
    const x = (i * 97) % 360,
      y = (i * 53) % 540;
    if (L == 2) {
      g.strokeStyle = "#9d8cff66";
      g.beginPath();
      g.arc(((x + T * 20) % 380) - 10, y, 12, 3.6, 5.8);
      g.stroke();
    } else circ(x, y, L == 4 ? 1.5 + Math.sin(T + i) : L == 1 ? 3 : 2, N[L][3]);
  }
  if (L == 3) {
    g.fillStyle = N[L][3];
    g.fillRect(30, 40, 300, 60);
    for (let i = 0; i < 7; i++) g.fillRect(30 + i * 47, 18, 20, 30);
    circ(180, 100, 28, N[L][2]);
  }
  if (L == 4) circ(300, 90, 45, "#7b3fc455");
}

/* ===== 8. MOVIMIENTO ===== */
let last = 0;
function loop(t) {
  const dt = Math.min((t - last) / 1000, 0.05);
  last = t;
  T = t / 1000;
  if (!busy) {
    let dx = (keys.ArrowRight || keys.d || 0) - (keys.ArrowLeft || keys.a || 0),
      dy = (keys.ArrowDown || keys.s || 0) - (keys.ArrowUp || keys.w || 0);
    if (!dx && !dy && goal) {
      dx = goal.x - p.x;
      dy = goal.y - p.y;
      if (Math.hypot(dx, dy) < 5) dx = dy = 0;
    }
    const m = Math.hypot(dx, dy);
    if (m) {
      p.x = Math.max(14, Math.min(346, p.x + (dx / m) * 160 * dt));
      p.y = Math.max(24, Math.min(520, p.y + (dy / m) * 160 * dt));
    }
    if (Math.hypot(p.x - cat.x, p.y - cat.y) > 34) {
      cat.x += (p.x - cat.x) * 3 * dt;
      cat.y += (p.y - cat.y) * 3 * dt;
    }
    for (const o of items) {
      if (busy) break;
      if (o.got || Math.hypot(p.x - o.x, p.y - o.y) > 28) continue;
      if (L == 0 && !o.cat) {
        o.shake = T + 0.2;
        continue;
      }
      touch(o);
    }
  }
  if (!busy) {
    caerEstrellas(dt);
    moverLuces();
    reloj(dt);
  }
  scene();
  adornosGalaxia();
  items.forEach(item);
  ok(GATO) ? pinta(GATO, cat.x, cat.y, 40, 40) : kitty(cat.x, cat.y);
  ok(YO) ? pinta(YO, p.x, p.y, 50, 60) : girl(p.x, p.y);
  requestAnimationFrame(loop);
}

/* ===== 9. CONTROLES ===== */
const c = $("c");
function aim(e) {
  const r = c.getBoundingClientRect(),
    k = Math.min(r.width / 360, r.height / 540);
  goal = {
    x: (e.clientX - r.left - (r.width - 360 * k) / 2) / k,
    y: (e.clientY - r.top - (r.height - 540 * k) / 2) / k,
  };
}
c.onpointerdown = (e) => {
  c.setPointerCapture(e.pointerId);
  aim(e);
};
c.onpointermove = (e) => {
  if (e.buttons) aim(e);
};
onkeydown = (e) => {
  if (!busy) {
    const k = e.key.length > 1 ? e.key : e.key.toLowerCase();
    keys[k] = 1;
    if (k.startsWith("Arrow")) e.preventDefault();
  }
};
onkeyup = (e) => {
  keys[e.key.length > 1 ? e.key : e.key.toLowerCase()] = 0;
};

start(0);
show(
  "<h1>Lumi y la estrella caída</h1><p>Una noche, un gatito negro llamado Lumi encontró una estrella caída. Para devolverla al cielo necesita la ayuda de una chica especial: Fernanda.</p>",
  [["Comenzar la aventura", () => start(0)]],
);
requestAnimationFrame(loop);