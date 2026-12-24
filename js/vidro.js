/* Topo em vidro: o nome "Zaion" vira vidro sobre feixes de luz, com adesivos dos projetos caindo atrás.
   O relevo das letras já vem pronto em assets/vidro-zaion.webp (feito por scripts/vidro_nome.py).
   O HTML manda no lugar e no tamanho; o canvas só acompanha. Sem WebGL, fica o título normal. */
(function () {
  "use strict";
  var root = document.documentElement;
  var hero = document.getElementById("home"), title = document.getElementById("hero-title");
  var layer = hero && hero.querySelector(".hero-atmosphere"), slot = title && title.firstElementChild;
  if (!layer || !slot) return;

  var MAP = { src: "assets/vidro-zaion.webp", w: 1280, h: 404, range: 20 };
  var coarse = matchMedia("(hover: none), (pointer: coarse)").matches;
  var MAX_DPR = coarse ? 1.25 : 1.5, COUNT = coarse ? 7 : 15;
  var THEMES = {
    dark: { bg: [32, 11, 43], a: [122, 31, 107], b: [242, 99, 46], c: [255, 194, 77], top: [255, 193, 99], low: [255, 77, 122], dark: 1 },
    light: { bg: [255, 203, 146], a: [255, 158, 69], b: [255, 143, 149], c: [255, 217, 94], top: [255, 138, 31], low: [232, 40, 92], dark: 0 }
  };

  var QUAD = "attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}";
  /* Feixes de luz: faixas diagonais que respiram devagar e somem na cor da página */
  var LIGHT = [
    "precision highp float;varying vec2 v;uniform vec2 res;uniform vec3 bg,a,b,c;uniform float t,dark,fim;",
    "float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}",
    "float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}",
    "float feixe(float x,float o,float w){x=(x-o)/w;return exp(-x*x);}",
    "void main(){",
    " vec2 q=vec2((v.x-.5)*res.x,(1.-v.y)*res.y)/min(res.x,1500.);",
    " q+=(vec2(n(q*2.2+t*.05),n(q*2.2+7.-t*.04))-.5)*.2;",
    " float x=q.x*.82+q.y*.57,y=q.y*.82-q.x*.57;",
    " float w=n(vec2(x*3.,y*.8-t*.06));",
    " vec3 k=bg;",
    " k=mix(k,a,feixe(x,-.18+.03*sin(t*.13),.2)*(.55+.45*w)*.95);",
    " k=mix(k,b,feixe(x,.2+.04*sin(t*.1+2.),.1)*(.35+.65*w)*mix(.95,.7,dark));",
    " k=mix(k,c,feixe(x,.04+.03*sin(t*.16+4.),.035)*w*mix(.95,.75,dark));",
    " k=mix(k,c,feixe(x,.52,.05)*(1.-w)*.5);",
    " float s=smoothstep(fim+.04,fim*.45,1.-v.y);",
    " gl_FragColor=vec4(mix(bg,k,s)+(h(gl_FragCoord.xy)-.5)/200.,1.);",
    "}"].join("\n");
  var STICKER_V = "attribute vec4 p;varying vec2 v;varying vec2 y;uniform vec2 res;void main(){v=p.zw;y=p.xy;gl_Position=vec4(p.x/res.x*2.-1.,1.-p.y/res.y*2.,0.,1.);}";
  var STICKER_F = "precision mediump float;varying vec2 v;varying vec2 y;uniform sampler2D atlas;uniform vec2 some,livre;uniform float menu;void main(){gl_FragColor=texture2D(atlas,v)*smoothstep(some.y,some.x,y.y)*max(smoothstep(livre.y,livre.y*1.35,y.y),smoothstep(livre.x,livre.x*1.06,y.x))*smoothstep(menu*.9,menu*1.3,y.y);}";
  /* Vidro: refrata a cena com dispersão de cor, tinge conforme o tema e acende a borda do lado do mouse */
  var GLASS = [
    "precision highp float;varying vec2 v;uniform sampler2D cena,relevo;uniform vec2 res,luz,tilt;uniform vec4 caixa;uniform vec3 topo,base;uniform float dark,entra,px;",
    "float h(vec2 c){return fract(sin(dot(c,vec2(127.1,311.7)))*43758.5453);}",
    "vec3 cor(vec2 q){return texture2D(cena,vec2(q.x,res.y-q.y)/res).rgb;}",
    "vec4 rel(vec2 q){vec2 u=(q-caixa.xy)/caixa.zw;vec2 d=step(vec2(0.),u)*step(u,vec2(1.));vec4 r=texture2D(relevo,clamp(u,0.,1.));r.b*=d.x*d.y;return r;}",
    "vec3 hard(vec3 x,vec3 y){return mix(2.*x*y,1.-2.*(1.-x)*(1.-y),step(vec3(.5),y));}",
    "float raio(vec2 d,float c,float s,float L){vec2 r=vec2(d.x*c+d.y*s,d.y*c-d.x*s);return exp(-abs(r.y)/(L*.022))*exp(-abs(r.x)/(L*.3));}",
    "float estrela(vec2 d,float L){return raio(d,1.,0.,L)+raio(d,.5,.866,L)+raio(d,.5,-.866,L)+.7*exp(-dot(d,d)/(L*L*.012));}",
    "void main(){",
    " vec2 q=vec2(v.x,1.-v.y)*res;vec3 k=cor(q);",
    " if(q.x>caixa.x-caixa.w&&q.x<caixa.x+caixa.z+caixa.w&&q.y>caixa.y-caixa.w*.6&&q.y<caixa.y+caixa.w*1.5){",
    "  float u=caixa.z/1280.;vec4 r=rel(q);float sd=(r.b-.5)*40.*u;",
    /* entrada em matriz de pontos: quadrados crescem em cada célula, da esquerda para a direita */
    "  float cel=max(5.,caixa.z/110.);vec2 id=floor((q-caixa.xy)/cel),f=abs(fract((q-caixa.xy)/cel)-.5);",
    "  float g=clamp(entra*1.8-id.x*cel/caixa.z-h(id)*.35,0.,1.);float pontos=entra>=1.?1.:step(max(f.x,f.y),g*.5)*step(.001,g);",
    "  float dentro=smoothstep(-px,px,sd)*pontos;",
    "  float sombra=smoothstep(0.,1.,rel(q-vec2(luz.x*-5.,9.)*u).b*1.25)*pontos*(1.-dentro);",
    "  k*=1.-sombra*mix(.2,.34,dark);",
    "  vec2 xy=(r.rg-.5)*2.;xy+=tilt*.14*(1.-dot(xy,xy));float l2=min(dot(xy,xy),1.);float z=sqrt(1.-l2);",
    "  vec3 N=vec3(xy,z);float F=caixa.w*.34*(.25+l2);vec3 s=vec3(0.);",
    "  for(int i=0;i<4;i++){float e=float(i)/3.;s.r+=cor(q-xy*F*(.90+e*.10)).r;s.g+=cor(q-xy*F*(1.0+e*.10)).g;s.b+=cor(q-xy*F*(1.1+e*.12)).b;}",
    "  s*=.25;",
    "  vec3 tinta=mix(topo,base,clamp((q.y-caixa.y)/caixa.w+xy.y*.22,0.,1.));",
    "  vec3 claro=s*pow(tinta,vec3(.28+1.05*pow(1.-z,1.4)));",
    "  vec3 escuro=mix(s,hard(clamp(s*1.05+.06,0.,1.),tinta),.62);",
    "  vec3 vidro=mix(claro,escuro,dark);",
    /* reflexos: faixa larga de estúdio em cima, brilho que corre pela borda e contraluz */
    "  vec3 L=normalize(vec3(luz*1.15,.62)),R=reflect(vec3(0.,0.,-1.),N);",
    "  float faixa=smoothstep(.34,.5,-R.y)*smoothstep(.86,.62,-R.y)*smoothstep(.05,.4,z);",
    "  float sp=pow(max(dot(N,L),0.),46.),sp2=pow(max(dot(N,normalize(vec3(-luz*1.3,.42))),0.),26.);",
    "  float borda=pow(1.-z,3.);",
    "  vidro+=faixa*mix(.30,.20,dark)+sp*.95+sp2*mix(.25,.42,dark)*mix(vec3(1.),topo,.5);",
    "  vidro+=borda*mix(vec3(-.02),topo*.42,dark)*(.55+.45*dot(xy,luz));",
    "  vidro*=1.-mix(.16,.0,dark)*smoothstep(3.*u,0.,sd);",
    "  k=mix(k,vidro,dentro);",
    /* filtro estrela nos pontos onde a luz do mouse bate de frente */
    "  if(entra>=1.){float L0=caixa.w*.42;",
    "   vec2 p1=caixa.xy+vec2(.205,.10)*caixa.zw,p2=caixa.xy+vec2(.955,.40)*caixa.zw,p3=caixa.xy+vec2(.035,.86)*caixa.zw;",
    "   float b1=smoothstep(.45,1.,dot(luz,vec2(.45,-.89))),b2=smoothstep(.45,1.,dot(luz,vec2(.97,-.2))),b3=smoothstep(.45,1.,dot(luz,vec2(-.8,.6)));",
    "   k+=(estrela(q-p1,L0)*b1+estrela(q-p2,L0)*b2+estrela(q-p3,L0)*b3)*mix(.55,.8,dark);}",
    " }",
    " gl_FragColor=vec4(k,1.);",
    "}"].join("\n");

  var canvas = document.createElement("canvas"); canvas.className = "hero-vidro"; canvas.setAttribute("aria-hidden", "true");
  var gl, P = {}, quad, stickBuf, stickData, fbo, sceneTex, map = new Image();
  var dpr = 1, scale = 1, W = 0, H = 0, box = { x: 0, y: 0, w: 1, h: 1 }, off = { x: 0, y: 0 }, free = { x: 0, y: 0 };
  var frame = 0, visible = true, lost = false, soft = false, start = 0, last = 0, clock = 0, slow = 0, seen = 0;
  var rest = Math.atan2(-.89, .45), ang = rest, angTo = rest, tilt = { x: 0, y: 0, tx: 0, ty: 0 }, mouse = { x: -1e4, y: -1e4 };
  var items = [];

  function still() { return soft || root.classList.contains("motion-reduced") || root.getAttribute("data-motion") === "reduce"; }
  /* durante a troca de tema o vidro espera parado, para os pontos abrirem lisos */
  function swapping() { return root.hasAttribute("data-theme-transition"); }
  function theme() { return THEMES[root.getAttribute("data-theme") === "light" ? "light" : "dark"]; }

  function program(vs, fs) {
    var p = gl.createProgram();
    [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(function (d) {
      var s = gl.createShader(d[0]); gl.shaderSource(s, d[1]); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    });
    gl.bindAttribLocation(p, 0, "p"); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("link");
    var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (var i = 0; i < n; i++) { var name = gl.getActiveUniform(p, i).name; u[name] = gl.getUniformLocation(p, name); }
    return { p: p, u: u };
  }
  function texture(unit, source, mip) {
    var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    if (source) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    return t;
  }

  /* Adesivos desenhados aqui mesmo: cada um vem de um projeto ou ferramenta do portfólio */
  var S = 256;
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function disc(c, x, y, r, color) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = color; c.fill(); }
  function word(c, text, size, color, y, mono) { c.fillStyle = color; c.font = "800 " + size + 'px "' + (mono ? "Geist Mono" : "Geist") + '", sans-serif'; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(text, 128, y); }
  function line(c, w, color, pts) { c.beginPath(); c.lineWidth = w; c.strokeStyle = color; c.lineCap = c.lineJoin = "round"; pts.forEach(function (p, i) { c[i ? "lineTo" : "moveTo"](p[0], p[1]); }); c.stroke(); }
  var ART = [
    /* Palheta Solar: uma palheta com o sol se pondo dentro */
    function (c) {
      c.beginPath(); c.moveTo(128, 232); c.bezierCurveTo(80, 190, 30, 128, 36, 78); c.bezierCurveTo(44, 20, 212, 20, 220, 78); c.bezierCurveTo(226, 128, 176, 190, 128, 232); c.closePath();
      c.fillStyle = "#3A0B4A"; c.fill(); c.lineWidth = 12; c.strokeStyle = "#FF2E93"; c.lineJoin = "round"; c.stroke();
      c.beginPath(); c.arc(128, 130, 52, Math.PI, 0); c.fillStyle = "#FFB25C"; c.fill();
      line(c, 10, "#FFB25C", [[70, 148], [186, 148]]); line(c, 8, "#FF7A2F", [[90, 168], [166, 168]]);
    },
    /* Libras: a mão que o site lê */
    function (c) {
      disc(c, 128, 128, 96, "#1F8A70"); var pele = "#FFE3C8";
      [[92, 76], [118, 56], [145, 60], [170, 82]].forEach(function (p) { line(c, 23, pele, [p, [p[0] * .4 + 79, 142]]); });
      line(c, 25, pele, [[66, 126], [100, 164]]); rr(c, 88, 128, 82, 68, 30); c.fillStyle = pele; c.fill();
    },
    /* LeitorLabial: os lábios e os pontos que a câmera acompanha */
    function (c) {
      disc(c, 128, 128, 96, "#8A1247");
      c.beginPath(); c.moveTo(48, 128); c.bezierCurveTo(78, 100, 98, 70, 128, 98); c.bezierCurveTo(158, 70, 178, 100, 208, 128); c.bezierCurveTo(166, 196, 90, 196, 48, 128); c.closePath(); c.fillStyle = "#FF6A88"; c.fill();
      c.beginPath(); c.moveTo(48, 128); c.quadraticCurveTo(128, 148, 208, 128); c.lineWidth = 9; c.strokeStyle = "#8A1247"; c.stroke();
      [[48, 128], [90, 88], [128, 98], [166, 88], [208, 128], [164, 172], [128, 180], [92, 172]].forEach(function (p) { disc(c, p[0], p[1], 7, "#FFF3EC"); });
    },
    function (c) { disc(c, 128, 128, 92, "#F58220"); disc(c, 128, 128, 74, "#3A1C08"); word(c, "304", 68, "#FFD9A8", 133); },
    function (c) {
      disc(c, 128, 128, 92, "#F0743A"); c.save(); c.beginPath(); c.arc(128, 128, 92, 0, 7); c.clip(); c.lineWidth = 8; c.strokeStyle = "#3D1430";
      line(c, 8, "#3D1430", [[128, 20], [128, 236]]); line(c, 8, "#3D1430", [[20, 128], [236, 128]]);
      [16, 240].forEach(function (x) { c.beginPath(); c.arc(x, 128, 74, 0, 7); c.stroke(); }); c.restore();
    },
    function (c) {
      rr(c, 88, 52, 80, 152, 14); c.save(); c.clip(); c.fillStyle = "#FFF"; c.fillRect(0, 0, S, S);
      ["#E23D6D", "#4B62E8"].forEach(function (k, j) { for (var i = -2; i < 4; i++) line(c, 19, k, [[70, 70 + i * 76 + j * 38], [186, 20 + i * 76 + j * 38]]); }); c.restore();
      c.fillStyle = "#3A0630"; rr(c, 76, 34, 104, 28, 12); c.fill(); rr(c, 76, 194, 104, 28, 12); c.fill();
    },
    function (c) { c.beginPath(); [[34, 122], [224, 42], [168, 214], [120, 160]].forEach(function (p, i) { c[i ? "lineTo" : "moveTo"](p[0], p[1]); }); c.closePath(); c.fillStyle = "#3FB6E8"; c.fill(); c.beginPath(); c.moveTo(224, 42); c.lineTo(120, 160); c.lineTo(116, 212); c.lineTo(94, 146); c.closePath(); c.fillStyle = "#1877A8"; c.fill(); },
    function (c) { rr(c, 30, 74, 196, 108, 34); c.fillStyle = "#7A3FE0"; c.fill(); word(c, "{ }", 88, "#FFE6F5", 124, true); },
    function (c) { rr(c, 26, 62, 204, 132, 20); c.fillStyle = "#1D1030"; c.fill(); [["#FF6B8E", 52], ["#FFC857", 76], ["#6EE7A8", 100]].forEach(function (d) { disc(c, d[1], 84, 8, d[0]); }); word(c, ">_ ok", 46, "#B9F5D0", 144, true); },
    function (c) {
      c.fillStyle = "#E8488F"; c.fillRect(54, 70, 148, 116); c.beginPath(); c.ellipse(128, 186, 74, 28, 0, 0, 7); c.fill();
      c.beginPath(); c.ellipse(128, 70, 74, 28, 0, 0, 7); c.fillStyle = "#FFB3D4"; c.fill(); word(c, "SQL", 52, "#FFF", 148);
    },
    function (c) { rr(c, 24, 82, 208, 92, 46); c.fillStyle = "#BDF25C"; c.fill(); c.save(); c.translate(-28, 0); word(c, "91", 58, "#1E3A0B", 132); c.restore(); line(c, 14, "#1E3A0B", [[154, 130], [170, 146], [200, 110]]); },
    function (c) { c.beginPath(); [[66, 36], [200, 138], [140, 146], [172, 210], [140, 224], [110, 160], [66, 200]].forEach(function (p, i) { c[i ? "lineTo" : "moveTo"](p[0], p[1]); }); c.closePath(); c.lineJoin = "round"; c.lineWidth = 14; c.strokeStyle = c.fillStyle = "#5B7BFF"; c.stroke(); c.fill(); },
    function (c) { line(c, 18, "#FF7A59", [[84, 60], [84, 196]]); line(c, 18, "#FF7A59", [[84, 150], [172, 112], [172, 92]]); [[84, 56], [84, 200], [172, 76]].forEach(function (p) { disc(c, p[0], p[1], 27, "#FF7A59"); disc(c, p[0], p[1], 11, "#FFF3EC"); }); },
    function (c) { for (var i = 0; i < 4; i++) { c.save(); c.translate(128, 128); c.rotate(i * Math.PI / 4); rr(c, -92, -17, 184, 34, 17); c.fillStyle = "#FFC93C"; c.fill(); c.restore(); } disc(c, 128, 128, 24, "#E0552F"); },
    function (c) { rr(c, 48, 48, 160, 160, 40); c.fillStyle = "#C2185B"; c.fill(); word(c, "Z", 132, "#FFD6EA", 136); }
  ];
  function atlas() {
    var out = document.createElement("canvas"); out.width = out.height = S * 4; var o = out.getContext("2d");
    ART.forEach(function (draw, i) {
      var a = document.createElement("canvas"), m = document.createElement("canvas"); a.width = a.height = m.width = m.height = S;
      draw(a.getContext("2d"));
      var c = m.getContext("2d"); c.drawImage(a, 0, 0); c.globalCompositeOperation = "source-in"; c.fillStyle = "#FFF"; c.fillRect(0, 0, S, S);
      var x = i % 4 * S, y = (i >> 2) * S;
      for (var d = 0; d < 28; d++) o.drawImage(m, x + Math.cos(d / 28 * 6.283) * 9, y + Math.sin(d / 28 * 6.283) * 9);
      o.drawImage(a, x, y);
    });
    return out;
  }
  function seed() {
    items = [];
    for (var i = 0; i < COUNT; i++) items.push({ i: i % ART.length, x: (i * .381966 + .06) % 1, y: (i + .5) / COUNT, v: .026 + (i * 7 % 5) * .0025, s: .78 + (i * 5 % 4) * .12, r: (i * 2.4) % 6.28, w: (i % 2 ? 1 : -1) * (.12 + (i % 3) * .06), dx: 0, dy: 0 });
    stickData = new Float32Array(COUNT * 24);
  }

  /* sem placa de vídeo o WebGL roda na CPU: um quadro parado, em meia resolução, em vez de pesar no computador */
  function context() {
    gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, powerPreference: "low-power" });
    if (!gl) return false;
    var info = gl.getExtension("WEBGL_debug_renderer_info");
    soft = /swiftshader|llvmpipe|software|basic render/i.test(String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)));
    if (soft) { scale = .5; root.classList.add("leve"); }
    return true;
  }
  function setup() {
    P.light = program(QUAD, LIGHT); P.stick = program(STICKER_V, STICKER_F); P.glass = program(QUAD, GLASS);
    quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    stickBuf = gl.createBuffer(); gl.enableVertexAttribArray(0);
    texture(1, map); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); texture(2, atlas(), true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    sceneTex = texture(0); fbo = gl.createFramebuffer();
    seed();
  }
  /* Lê o lugar do título no HTML; só roda quando algo muda de tamanho */
  function measure() {
    var l = layer.getBoundingClientRect(), s = slot.getBoundingClientRect(); if (!l.width || !s.width) return;
    off.x = l.left + window.scrollX; off.y = l.top + window.scrollY;
    dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR) * scale;
    var w = Math.round(l.width * dpr), h = Math.round(l.height * dpr);
    if (w !== W || h !== H) {
      W = canvas.width = w; H = canvas.height = h;
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, sceneTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, sceneTex, 0);
      gl.viewport(0, 0, W, H);
    }
    /* os adesivos não passam por trás do menu nem da frase de cima */
    var line = hero.querySelector(".hero-eyebrow"), e = line && line.getBoundingClientRect();
    if (e && e.width) free = { x: (e.right + 16 - l.left) * dpr, y: (e.bottom - l.top) * dpr };
    var bw = s.width * dpr; box = { x: (s.left - l.left) * dpr, y: (s.top - l.top) * dpr, w: bw, h: bw * MAP.h / MAP.w };
  }
  function rgb(u, c) { gl.uniform3f(u, c[0] / 255, c[1] / 255, c[2] / 255); }
  function bindQuad() { gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); }

  function stickers(dt) {
    var size = Math.max(56 * dpr, box.w * .105), top = -size, end = box.y + box.h + size * 1.1, span = end - top, n = 0;
    var mx = mouse.x * dpr, my = mouse.y * dpr;
    items.forEach(function (o) {
      o.y += o.v * dt; if (o.y > 1) { o.y -= 1; o.x = (o.x + .618) % 1; o.dx = o.dy = 0; } o.r += o.w * dt;
      var x = box.x + (o.x * 1.02 - .01) * box.w + Math.sin(clock * .5 + o.i) * size * .12 + o.dx, y = top + o.y * span + o.dy;
      /* o mouse empurra de leve quem estiver por perto */
      var ax = x - mx, ay = y - my, d = Math.sqrt(ax * ax + ay * ay), reach = size * 1.5;
      if (d < reach && d > 1) { var f = (1 - d / reach) * size * 2.2 * dt; o.dx += ax / d * f; o.dy += ay / d * f; o.r += ax / d * dt * 1.4; }
      o.dx *= Math.exp(-dt * .5); o.dy *= Math.exp(-dt * .5);
      var s = size * o.s * .62, c = Math.cos(o.r) * s, q = Math.sin(o.r) * s, u = o.i % 4 / 4, w = (o.i >> 2) / 4, e = .25;
      [[-1, -1, 0, 0], [1, -1, 1, 0], [-1, 1, 0, 1], [-1, 1, 0, 1], [1, -1, 1, 0], [1, 1, 1, 1]].forEach(function (k) {
        stickData[n++] = x + k[0] * c - k[1] * q; stickData[n++] = y + k[0] * q + k[1] * c; stickData[n++] = u + k[2] * e; stickData[n++] = w + k[3] * e;
      });
    });
    gl.useProgram(P.stick.p); gl.bindBuffer(gl.ARRAY_BUFFER, stickBuf); gl.bufferData(gl.ARRAY_BUFFER, stickData, gl.DYNAMIC_DRAW);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
    gl.uniform2f(P.stick.u.res, W, H); gl.uniform1i(P.stick.u.atlas, 2); gl.uniform2f(P.stick.u.some, box.y + box.h * .72, box.y + box.h * 1.04); gl.uniform2f(P.stick.u.livre, free.x, free.y); gl.uniform1f(P.stick.u.menu, 80 * dpr);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.drawArrays(gl.TRIANGLES, 0, COUNT * 6); gl.disable(gl.BLEND);
  }

  function render(dt, entra) {
    var T = theme(), u;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); bindQuad(); gl.useProgram(P.light.p); u = P.light.u;
    gl.uniform2f(u.res, W / dpr, H / dpr); rgb(u.bg, T.bg); rgb(u.a, T.a); rgb(u.b, T.b); rgb(u.c, T.c); gl.uniform1f(u.t, clock + 20); gl.uniform1f(u.dark, T.dark); gl.uniform1f(u.fim, .94);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    stickers(dt);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); bindQuad(); gl.useProgram(P.glass.p); u = P.glass.u;
    gl.uniform1i(u.cena, 0); gl.uniform1i(u.relevo, 1); gl.uniform2f(u.res, W, H); gl.uniform4f(u.caixa, box.x, box.y, box.w, box.h);
    gl.uniform2f(u.luz, Math.cos(ang), Math.sin(ang)); gl.uniform2f(u.tilt, tilt.x, tilt.y);
    rgb(u.topo, T.top); rgb(u.base, T.low); gl.uniform1f(u.dark, T.dark); gl.uniform1f(u.entra, entra); gl.uniform1f(u.px, .8);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function tick(now) {
    frame = 0; if (lost || !visible || document.hidden || !W || swapping()) { last = 0; return; }
    var calm = still(), dt = last ? Math.min(.05, (now - last) / 1000) : 0;
    /* aparelho lento: baixa a resolução uma ou duas vezes em vez de travar */
    if (last && !calm && now - start > 2500) { seen++; if (now - last > 30) slow++; if (seen === 60) { if (slow > 30 && scale > .55) { scale *= .75; measure(); } seen = slow = 0; } }
    last = calm ? 0 : now; if (!calm) clock += dt;
    var entra = calm ? 1 : Math.max(0, Math.min(1, (now - start) / 1300));
    var d = Math.atan2(Math.sin(angTo - ang), Math.cos(angTo - ang)); ang += d * (1 - Math.exp(-6 * dt));
    tilt.x += (tilt.tx - tilt.x) * (1 - Math.exp(-5 * dt)); tilt.y += (tilt.ty - tilt.y) * (1 - Math.exp(-5 * dt));
    render(calm ? 0 : dt, entra);
    if (entra > .35) title.classList.add("is-vidro");
    if (!calm) ask();
  }
  function ask() { if (!frame) frame = requestAnimationFrame(tick); }
  function fit() { if (lost) return; measure(); ask(); }

  function begin() {
    if (!gl) { if (!context()) return; if (soft) { setTimeout(begin, 2500); return; } }
    if (swapping()) { setTimeout(begin, 200); return; }
    try { setup(); } catch (_) { return; }
    layer.appendChild(canvas); hero.classList.add("tem-vidro"); measure(); start = performance.now(); ask();
    canvas.addEventListener("webglcontextlost", function () { lost = true; canvas.remove(); hero.classList.remove("tem-vidro"); title.classList.remove("is-vidro"); });
    if ("ResizeObserver" in window) { var ro = new ResizeObserver(fit); ro.observe(layer); ro.observe(slot); } else addEventListener("resize", fit);
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible) ask(); }).observe(layer);
    document.addEventListener("visibilitychange", ask);
    /* tema e pausa: redesenha na hora, para a troca de tema já fotografar a cor nova */
    new MutationObserver(function (list) {
      if (lost || !W) return;
      if (list.some(function (m) { return m.attributeName === "data-theme"; })) render(0, start && performance.now() - start < 1300 && !still() ? 0 : 1);
      ask();
    }).observe(root, { attributes: true, attributeFilter: ["data-theme", "data-motion", "data-theme-transition"] });
    if (!coarse) {
      addEventListener("pointermove", function (e) {
        if (!visible) return;
        mouse.x = e.clientX + window.scrollX - off.x; mouse.y = e.clientY + window.scrollY - off.y;
        var cx = (box.x + box.w / 2) / dpr, cy = (box.y + box.h / 2) / dpr, x = mouse.x - cx, y = mouse.y - cy;
        if (x * x + y * y > 400) angTo = Math.atan2(y * 2.2, x);
        tilt.tx = Math.max(-1, Math.min(1, x / (box.w / dpr))); tilt.ty = Math.max(-1, Math.min(1, y / (box.h / dpr) / 2));
      }, { passive: true });
      root.addEventListener("pointerleave", function () { angTo = rest; tilt.tx = tilt.ty = 0; mouse.x = mouse.y = -1e4; });
    }
  }
  /* O nome em texto aparece primeiro; o vidro entra depois, sem atrasar a página */
  var fonts = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('800 40px "Geist"'), document.fonts.load('600 40px "Geist Mono"')]).catch(function () {}) : Promise.resolve();
  map.src = MAP.src;
  Promise.all([map.decode ? map.decode() : new Promise(function (ok, no) { map.onload = ok; map.onerror = no; }), fonts]).then(function () {
    if ("requestIdleCallback" in window) requestIdleCallback(begin, { timeout: 800 }); else setTimeout(begin, 60);
  }, function () {});
})();
