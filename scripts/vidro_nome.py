"""Gera assets/vidro-zaion.webp: o relevo do nome usado pelo vidro do topo (js/vidro.js).
R e G guardam a normal da superfície; B guarda a distância até a borda (0.5 = borda).
Uso: pip install fonttools brotli scipy pillow numpy && python scripts/vidro_nome.py"""
import io
import numpy as np
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve

TEXTO, LARGURA, MARGEM, ALCANCE = "Zaion", 1280, 28, 20
fonte = instantiateVariableFont(TTFont("assets/fonts/geist-latin.woff2"), {"wght": 850})
fonte.flavor = None
buf = io.BytesIO(); fonte.save(buf); buf.seek(0)
f = ImageFont.truetype(buf, 520)

# Letras bem próximas, para o vidro quase se fundir entre elas
im = Image.new("L", (2200, 900)); d = ImageDraw.Draw(im); x = 100
for c in TEXTO:
    d.text((x, 100), c, font=f, fill=255); x += f.getlength(c) - 14
im = im.crop(im.getbbox())
w = LARGURA - 2 * MARGEM; h = round(im.height * w / im.width)
a = np.pad(np.asarray(im.resize((w, h), Image.LANCZOS), float) / 255, MARGEM)
# Cantos arredondados: abre e fecha a forma com um desfoque
dentro = nd.gaussian_filter(a, 9) > .5

# Superfície inflada: resolve lap(u) = -1 com u = 0 na borda; sqrt(2u) dá o perfil de um tubo
idx = -np.ones(dentro.shape, int); ys, xs = np.nonzero(dentro); n = len(ys); idx[ys, xs] = np.arange(n)
li, co, va = [np.arange(n)], [np.arange(n)], [np.full(n, 4.)]
for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
    v = idx[ys + dy, xs + dx]; k = v >= 0
    li.append(np.nonzero(k)[0]); co.append(v[k]); va.append(np.full(k.sum(), -1.))
u = np.zeros(dentro.shape)
u[ys, xs] = spsolve(coo_matrix((np.concatenate(va), (np.concatenate(li), np.concatenate(co)))).tocsc(), np.ones(n))
z = np.sqrt(2 * u)
gy, gx = np.gradient(nd.gaussian_filter(z, 1.2))
m = np.sqrt(gx**2 + gy**2 + 1); nx, ny = -gx / m, -gy / m
# Fora da letra, repete a normal mais próxima para a borda não serrilhar
miolo = nd.binary_erosion(dentro, iterations=2)
iy, ix = nd.distance_transform_edt(~miolo, return_distances=False, return_indices=True)
nx, ny = (nd.gaussian_filter(c[iy, ix], 1.5) for c in (nx, ny))
dist = nd.gaussian_filter(nd.distance_transform_edt(dentro) - nd.distance_transform_edt(~dentro), 1)
rgb = np.stack([nx * .5 + .5, ny * .5 + .5, np.clip(dist / (2 * ALCANCE) + .5, 0, 1)], -1)
Image.fromarray((rgb * 255 + .5).astype("uint8")).save("assets/vidro-zaion.webp", lossless=True, method=6)
print(rgb.shape)
