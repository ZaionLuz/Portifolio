/* Retrato em código: a foto é redesenhada com o texto deste próprio arquivo.
   Na chegada o código vira foto; o mouse abre uma lente; ao rolar, a foto volta a ser código.
   Só desenha enquanto algo muda. Sem WebGL ou com movimento reduzido, fica a foto normal. */
(function retrato() {
  "use strict";
  var root = document.documentElement;
  var card = document.getElementById("identity-card");
  var face = card && card.querySelector(".identity-front");
  var photo = face && face.querySelector("img");
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!photo || calm.matches) return;

  var COLS = 64, ROWS = 40, TEX = 1024;
  var VERT = "attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}";
  var FRAG = [
    "precision highp float;varying vec2 v;",
    "uniform sampler2D foto,texto;uniform vec2 grade,ponto;uniform float codigo,lente,tempo;",
    "float h(vec2 c){return fract(sin(dot(c,vec2(127.1,311.7)))*43758.5453);}",
    "void main(){",
    " vec2 c=floor(v*grade),m=(c+.5)/grade;float r=h(c);",
    /* varredura diagonal com borda irregular, célula por célula */
    " float s=codigo*1.5-.25-(m.y*.55+m.x*.15+r*.3);",
    " float d=lente-distance(m,ponto)-(r-.5)*.07;",
    " float a=max(s*8.,d*26.);float k=clamp(a,0.,1.);",
    " vec4 f=texture2D(foto,v);",
    " float l=dot(texture2D(foto,m).rgb,vec3(.3,.59,.11));l=pow(smoothstep(.04,.72,l),.8);",
    " float borda=(1.-smoothstep(0.,1.6,abs(a-.5)));",
    /* na borda as letras embaralham antes de assentar */
    " vec2 q=c+floor(vec2(h(c+floor(tempo*14.)),h(c.yx+floor(tempo*14.)))*grade)*step(.35,borda);",
    " float t=texture2D(texto,(mod(q,grade)+fract(v*grade))/grade).r;",
    " vec3 fundo=vec3(.085,.004,.066);",
    " vec3 tinta=mix(vec3(.36,.05,.29),mix(vec3(.89,.5,.78),vec3(1.,.93,.97),smoothstep(.5,1.,l)),smoothstep(0.,.6,l));",
    " vec3 code=fundo+tinta*l*.2+tinta*t*(.22+l*1.05);",
    " code+=vec3(.95,.6,.88)*t*borda*.55;",
    " gl_FragColor=vec4(mix(f.rgb,code,k),1.);",
    "}"
  ].join("\n");

  var canvas = document.createElement("canvas");
  canvas.className = "portrait-code";
  canvas.setAttribute("aria-hidden", "true");
  var gl = null, U = {};
  var state = { code: 1, scroll: 0, lens: 0, lensTo: 0, x: .5, y: .5, tx: .5, ty: .5 };
  var introAt = 0, frame = 0, visible = true, lost = false;

  function shader(type, source) {
    var s = gl.createShader(type);
    gl.shaderSource(s, source); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  function texture(unit, source) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source);
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]
      .forEach(function (o) { gl.texParameteri(gl.TEXTURE_2D, o[0], o[1]); });
  }
  /* A "página" de texto que dá as letras ao retrato: o código desta função, sem espaços sobrando */
  function sourcePage() {
    var c = document.createElement("canvas"); c.width = c.height = TEX;
    var x = c.getContext("2d"), text = retrato.toString().replace(/\s+/g, " ");
    var w = TEX / COLS, h = TEX / ROWS, n = 0;
    x.fillStyle = "#000"; x.fillRect(0, 0, TEX, TEX);
    x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle";
    x.font = "600 " + Math.round(h * .92) + 'px "Geist Mono", monospace';
    for (var r = 0; r < ROWS; r++) for (var i = 0; i < COLS; i++) {
      var ch = text.charAt(n++ % text.length);
      if (ch !== " ") x.fillText(ch, (i + .5) * w, (r + .54) * h, w * 1.05);
    }
    return c;
  }
  function setup() {
    gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
    if (!gl) return false;
    var prog = gl.createProgram();
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, "p");
    gl.vertexAttribPointer(gl.getAttribLocation(prog, "p"), 2, gl.FLOAT, false, 0, 0);
    ["foto", "texto", "grade", "ponto", "codigo", "lente", "tempo"].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });
    texture(0, photo); texture(1, sourcePage());
    gl.uniform1i(U.foto, 0); gl.uniform1i(U.texto, 1); gl.uniform2f(U.grade, COLS, ROWS);
    return true;
  }
  function size() {
    var s = Math.round(face.clientWidth * Math.min(window.devicePixelRatio || 1, 1.5));
    if (s && canvas.width !== s) { canvas.width = canvas.height = s; gl.viewport(0, 0, s, s); }
  }
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function paused() { return root.classList.contains("motion-reduced"); }

  function draw(now) {
    frame = 0;
    if (lost || !visible) return;
    if (paused()) { canvas.style.opacity = "0"; return; }
    canvas.style.opacity = "1";
    var t = Math.max(0, Math.min(1, (now - introAt) / 2100));
    state.code = Math.max(1 - ease(t), state.scroll);
    state.lens += (state.lensTo - state.lens) * .14;
    state.x += (state.tx - state.x) * .2; state.y += (state.ty - state.y) * .2;
    gl.uniform1f(U.codigo, state.code); gl.uniform1f(U.lente, state.lens);
    gl.uniform2f(U.ponto, state.x, state.y); gl.uniform1f(U.tempo, now / 1000 % 100);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    var moving = t < 1 || state.lensTo > 0 || state.lens > .004;
    if (moving) ask();
  }
  function ask() { if (!frame) frame = requestAnimationFrame(draw); }
  function onScroll() {
    var p = Math.max(0, Math.min(1, (window.scrollY / window.innerHeight - .03) / .3));
    if (p !== state.scroll) { state.scroll = p; ask(); }
  }

  function start() {
    try { if (!setup()) return; } catch (_) { return; }
    face.appendChild(canvas); size();
    introAt = performance.now() + 450;
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", function () { size(); ask(); });
    canvas.addEventListener("webglcontextlost", function () { lost = true; canvas.remove(); });
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        state.tx = (e.clientX - r.left) / r.width; state.ty = (e.clientY - r.top) / r.height;
        if (!state.lensTo) { state.x = state.tx; state.y = state.ty; }
        state.lensTo = .29; ask();
      }, { passive: true });
      card.addEventListener("pointerleave", function () { state.lensTo = 0; ask(); });
    }
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible) ask(); }).observe(card);
    new MutationObserver(ask).observe(root, { attributes: true, attributeFilter: ["class"] });
    onScroll(); ask();
  }
  var font = document.fonts && document.fonts.load ? document.fonts.load('600 20px "Geist Mono"').catch(function () {}) : Promise.resolve();
  /* O WebGL só começa depois da primeira pintura e do evento load: a foto aparece primeiro e o texto não espera o shader. */
  function later() {
    var go = function () { if ("requestIdleCallback" in window) requestIdleCallback(start, { timeout: 1500 }); else setTimeout(start, 200); };
    if (document.readyState === "complete") go(); else addEventListener("load", go, { once: true });
  }
  Promise.all([photo.decode ? photo.decode() : Promise.resolve(), font]).then(later, function () {});
})();

/* Painel do GitHub: mostra 6 repositórios e deixa o resto a um clique */
(function () {
  var panel = document.getElementById("github-dashboard"); if (!panel) return;
  var LIMIT = 6, open = false;
  function paint() {
    var wrap = panel.querySelector(".gh-table-wrap"), old = panel.querySelector(".gh-more");
    var total = wrap ? wrap.querySelectorAll("tbody tr").length : 0, en = document.documentElement.lang.indexOf("en") === 0;
    panel.classList.toggle("is-short", !open && total > LIMIT);
    if (total <= LIMIT) { if (old) old.remove(); return; }
    var text = open ? (en ? "Show fewer" : "Mostrar menos") : (en ? "Show all " + total : "Ver todos os " + total);
    if (old && old.textContent === text) return;
    if (!old) {
      old = document.createElement("button"); old.type = "button"; old.className = "gh-button gh-more";
      old.addEventListener("click", function () { open = !open; paint(); });
      wrap.parentNode.insertBefore(old, wrap.nextSibling);
    }
    old.textContent = text; old.setAttribute("aria-expanded", String(open));
  }
  new MutationObserver(paint).observe(panel, { childList: true });
  paint();
})();

/* Contato rápido: em telas sem margem lateral, sai da frente enquanto a pessoa desce lendo */
(function () {
  var last = window.scrollY, root = document.documentElement;
  addEventListener("scroll", function () {
    var y = window.scrollY; if (Math.abs(y - last) < 8) return;
    root.classList.toggle("is-reading", y > last); last = y;
  }, { passive: true });
})();
