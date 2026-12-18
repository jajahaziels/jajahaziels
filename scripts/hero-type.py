# Regenerates hero-type.json (text outlines for the header).
# Needs: pip install fonttools uharfbuzz, and Bricolage Grotesque (OFL) saved as fonts/bricolage.ttf:
# https://github.com/google/fonts/tree/main/ofl/bricolagegrotesque
# Usage: python hero-type.py '{"name":["Jahaziel Sison",720,72,64,0,0], ...}' > hero-type.json
import json, sys, uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
import io

src = "fonts/bricolage.ttf"
def instance(wght, opsz):
    f = TTFont(src)
    f = instantiateVariableFont(f, {"wght": wght, "opsz": opsz, "wdth": 100})
    buf = io.BytesIO(); f.save(buf); data = buf.getvalue()
    return TTFont(io.BytesIO(data)), data

def shape(text, wght, opsz, size, x, y):
    font, data = instance(wght, opsz)
    upem = font["head"].unitsPerEm
    hf = hb.Font(hb.Face(data))
    b = hb.Buffer(); b.add_str(text); b.guess_segment_properties(); hb.shape(hf, b)
    gs = font.getGlyphSet(); order = font.getGlyphOrder()
    s = size / upem; pen = SVGPathPen(gs, lambda v: f"{v:.1f}".rstrip('0').rstrip('.'))
    cx = 0
    for info, pos in zip(b.glyph_infos, b.glyph_positions):
        name = order[info.codepoint]
        gs[name].draw(TransformPen(pen, (s, 0, 0, -s, x + (cx + pos.x_offset) * s, y - pos.y_offset * s)))
        cx += pos.x_advance
    return {"d": pen.getCommands(), "w": round(cx * s, 1)}

spec = json.loads(sys.argv[1])
out = {k: shape(*v) for k, v in spec.items()}
print(json.dumps(out))
