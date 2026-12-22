"""Draws figure 1 of the README: map-light.svg and map-dark.svg (wide), and map-phone.svg (one column, both themes).

    python .github/scripts/draw_map.py site/assets/img

GitHub rewrites every <source> that mentions prefers-color-scheme when a reader has picked a theme by hand, and drops
its width condition. The phone figure is therefore one file that switches theme by itself.

Nothing is hidden at rest: numbers and written cells are drawn in their final state, and the animation only plays on
top of it. Readers who prefer reduced motion, and viewers without CSS animation, see the finished figure.
"""
import sys
OUT = sys.argv[1]
SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif"
MONO = "ui-monospace,SFMono-Regular,Consolas,Menlo,monospace"
THEMES = {
    'light': dict(bg='#FBFAF7', line='#E4E1D9', card='#FFFFFF', ink='#1B2130', mut='#5E6675', cell='#E3E6EC', cell2='#D2D7E0',
                  trunk='#2B3346', wc='#3C5488', mc='#7A5195', bio='#1F8077', wcb='#EEF2FA', mcb='#F5EFF9', biob='#E9F5F3', inv='#FFFFFF'),
    'dark': dict(bg='#0D1322', line='#27304A', card='#141C30', ink='#EEF1F8', mut='#A2ABC0', cell='#28314A', cell2='#353F5C',
                 trunk='#C9D1E4', wc='#86A6F4', mc='#C39BE6', bio='#5FD0C2', wcb='#1A2645', mcb='#281F3C', biob='#132E33', inv='#0D1322'),
}
CARDS = [
    dict(k='wc', name='WeightCode', does='rewrites existing weights', st='paper + code', solid=True,
         a='0%', b='99.8%', unit='exact match', l1='From a grammar rule, a Transformer', l2='learns to use a new verb in commands.',
         ex=('&#8220;jump twice&#8221;', 'JUMP JUMP')),
    dict(k='mc', name='ModelCode', does='adds new computation', st='paper soon', solid=False,
         a='&#8804; 0.6%', b='100%', unit='pairs solved', l1='3 of 4 LLMs track a state exactly.', l2='Prompts, LoRA, weight edits: &#8804; 1.4%.',
         ex=('start A, then J, K', 'G')),
    dict(k='bio', name='BioCode', does='writes into scientific models', st='in progress', solid=False,
         a='0.70', b='0.84', unit='AUROC', l1='A pathology model finds dividing', l2='cells in a new tumour type.',
         ex=('lymphoma patch', 'dividing cell?')),
]
LOOP = 12.0            # seconds
START = (0.4, 2.6, 4.8)  # when each program leaves the LLM
TRAVEL = 1.5


def pct(s):
    return f'{100 * s / LOOP:.2f}%'


class Fig:
    def __init__(self, t, w, h, label):
        self.t, self.o, self.css, self.w, self.h = t, [], [], w, h
        self.label = label

    def a(self, s):
        self.o.append(s)

    def text(self, x, y, s, size=16, fill=None, w=400, anchor='start', font=SANS):
        self.a(f'<text x="{x:g}" y="{y:g}" font-family="{font}" font-size="{size}" font-weight="{w}" fill="{fill or self.t["ink"]}" text-anchor="{anchor}">{s}</text>')

    def rect(self, x, y, w, h, r, fill, stroke=None, sw=1, cls=''):
        self.a(f'<rect x="{x:g}" y="{y:g}" width="{w:g}" height="{h:g}" rx="{r}" fill="{fill}"' + (f' stroke="{stroke}" stroke-width="{sw}"' if stroke else '') + (f' class="{cls}"' if cls else '') + '/>')

    def program(self, n, col, path):
        """A small 'p' chip that leaves the LLM and runs down one branch."""
        s, e = START[n], START[n] + TRAVEL
        self.css.append(f'@keyframes go{n}{{0%,{pct(s)}{{offset-distance:0%;opacity:0}}{pct(s + .12)}{{opacity:1}}{pct(e - .08)}{{opacity:1}}{pct(e)},100%{{offset-distance:100%;opacity:0}}}}'
                        f'@supports (offset-path:path("M0 0H1")){{.p{n}{{offset-path:path("{path}");offset-rotate:0deg;animation:go{n} {LOOP:g}s cubic-bezier(.45,.05,.55,.95) infinite}}}}')
        self.a(f'<g class="p p{n}"><circle r="13" fill="{col}"/><text y="5.5" font-family="{MONO}" font-size="17" font-weight="700" fill="{self.t["inv"]}" text-anchor="middle">p</text></g>')

    def lights(self, n):
        """Written cells go out when the program is on its way and light up, column by column, when it arrives."""
        s, e = START[n], START[n] + TRAVEL
        for c in range(10):
            on = e + .05 + .07 * c
            self.css.append(f'@keyframes on{n}{c}{{0%,{pct(max(s - .3, .05))}{{opacity:1}}{pct(s)},{pct(on)}{{opacity:0}}{pct(on + .25)},100%{{opacity:1}}}}.c{n}{c}{{animation:on{n}{c} {LOOP:g}s linear infinite}}')

    def network(self, c, n, gx, gy, s=13, p=17.0):
        t, col = self.t, self.t[c['k']]
        for r in range(6):
            for q in range(10):
                f = t['cell2'] if (r * 7 + q * 5) % 6 == 0 else t['cell']
                x, y = gx + q * p, gy + r * p
                self.a(f'<rect x="{x:g}" y="{y:g}" width="{s}" height="{s}" rx="3" fill="{f}"/>')
                if (c['k'] == 'wc' and r in (0, 5)) or (c['k'] == 'bio' and r == 2):
                    self.a(f'<g class="c{n}{q}"><rect x="{x:g}" y="{y:g}" width="{s}" height="{s}" rx="3" fill="{col}" fill-opacity="{0.62 + 0.38 * ((q * 3 + r) % 5) / 4:.2f}"/></g>')
        gr, gb = gx + 9 * p + s, gy + 5 * p + s
        return gr, gb

    def picture(self, c, n, gx, gy):
        t, col, soft = self.t, self.t[c['k']], self.t[c['k'] + 'b']
        gr, gb = self.network(c, n, gx, gy)
        if c['k'] == 'wc':
            self.text(gr + 20, gy + 40, '257', 34, col, 750)
            self.text(gr + 20, gy + 63, 'of 803,975', 15, t['mut'])
            self.text(gr + 20, gy + 83, 'weights', 15, t['mut'])
        elif c['k'] == 'mc':
            bx = gr + 24
            self.a(f'<g class="c{n}2">')
            for yy, y2 in ((gy + 6, gy + 26), (gb - 6, gy + 72)):
                self.a(f'<path d="M{gr + 3:g} {yy:g}C{gr + 15:g} {yy:g} {bx - 13:g} {y2:g} {bx - 1:g} {y2:g}" fill="none" stroke="{col}" stroke-width="2.2"/>')
            self.rect(bx, gy + 4, 90, 90, 11, soft, col, 2)
            self.text(bx + 45, gy + 36, 'new', 16, col, 700, 'middle')
            self.text(bx + 45, gy + 55, 'module', 16, col, 700, 'middle')
            self.a('</g>')
            for q in range(5):
                self.a(f'<g class="c{n}{4 + q}"><rect x="{bx + 9.5 + q * 15:g}" y="{gy + 69:g}" width="11" height="11" rx="2.5" fill="{col}" fill-opacity="{1 if q == 3 else .34}"/></g>')
        else:
            x, y = gr + 66, gy + 49
            self.a(f'<circle cx="{x:g}" cy="{y:g}" r="45" fill="{soft}" stroke="{col}" stroke-width="2"/>')
            for dx, dy, r in ((-24, -16, 6), (18, -27, 5), (28, 2, 6), (-28, 13, 5), (-6, 31, 6), (20, 25, 5), (-2, -31, 4.5)):
                self.a(f'<circle cx="{x + dx:g}" cy="{y + dy:g}" r="{r}" fill="{t["mut"]}" fill-opacity=".38"/>')
            self.a(f'<g transform="rotate(-24 {x:g} {y:g})" fill="{col}"><rect x="{x - 11:g}" y="{y - 7.5:g}" width="22" height="5" rx="2.5"/><rect x="{x - 11:g}" y="{y + 2.5:g}" width="22" height="5" rx="2.5"/></g>')
            self.a(f'<g class="c{n}9"><circle cx="{x:g}" cy="{y:g}" r="16.5" fill="none" stroke="{col}" stroke-width="2.4"/></g>')

    def card(self, c, n, x, y, w, h):
        t, col, soft = self.t, self.t[c['k']], self.t[c['k'] + 'b']
        self.rect(x, y, w, h, 16, t['card'], col if c['solid'] else t['line'], 2 if c['solid'] else 1.5)
        L, R = x + 22, x + w - 22
        self.text(L, y + 45, c['name'], 25, col, 750)
        self.text(R, y + 42, c['st'], 14.5, col, 600, 'end')
        self.text(L, y + 70, c['does'], 16.5, t['mut'], 500)
        self.picture(c, n, L, y + 92)
        # the result, in the same form on every card
        self.a(f'<text x="{L:g}" y="{y + 238:g}" font-family="{SANS}" font-weight="750"><tspan font-size="21" font-weight="600" fill="{t["mut"]}">{c["a"]}</tspan>'
               f'<tspan font-size="21" font-weight="600" fill="{t["mut"]}" dx="7">&#8594;</tspan><tspan font-size="34" fill="{col}" dx="7">{c["b"]}</tspan>'
               f'<tspan font-size="15" font-weight="500" fill="{t["mut"]}" dx="9">{c["unit"]}</tspan></text>')
        self.text(L, y + 266, c['l1'], 16, None)
        self.text(L, y + 287, c['l2'], 16, None if c['k'] != 'mc' else t['mut'])
        self.rect(L, y + 304, w - 44, 36, 9, soft)
        self.a(f'<text x="{x + w / 2:g}" y="{y + 327:g}" font-family="{MONO}" font-size="15" text-anchor="middle" fill="{t["ink"]}">{c["ex"][0]} <tspan fill="{col}" font-weight="700">&#8594; {c["ex"][1]}</tspan></text>')

    def out(self):
        anim = ''.join(self.css)
        head = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {self.w} {self.h}" role="img" aria-label="{self.label}">\n'
                f'<style>.p{{opacity:0}}@media (prefers-reduced-motion:no-preference){{{anim}}}</style>\n')
        return head + '\n'.join(self.o) + '\n</svg>\n'


LABEL = ('An LLM writes a program p, and running p writes a new capability into a trained network with no gradient steps. '
         'WeightCode rewrites existing weights, ModelCode adds new computation, BioCode writes into scientific models.')


def link(f, col, d, head):
    f.a(f'<path d="{d}" fill="none" stroke="{col}" stroke-width="2.2"/>')
    x, y = head
    f.a(f'<path d="M{x - 6:g} {y + 9:g}L{x:g} {y:g}L{x + 6:g} {y + 9:g}" fill="none" stroke="{col}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>')


def wide(t):
    W, H = 1080, 622
    f = Fig(t, W, H, LABEL)
    f.rect(1, 1, W - 2, H - 2, 18, t['bg'], t['line'], 1.5)
    f.a(f'<text x="{W / 2:g}" y="44" font-family="{SANS}" font-size="20" text-anchor="middle" fill="{t["ink"]}"><tspan font-weight="700">An LLM writes a program p.</tspan>'
        f'<tspan dx="7" fill="{t["mut"]}">Running p writes a new capability into a trained network, with no gradient steps.</tspan></text>')
    ty, cw, cy, ch, gap = 96, 330, 176, 360, 21
    xs = [24 + n * (cw + gap) for n in range(3)]
    nodes = [x + 186 for x in xs]
    f.a(f'<path d="M100 {ty}H{nodes[2] - 44}" stroke="{t["trunk"]}" stroke-width="4" stroke-linecap="round"/>')
    for n, c in enumerate(CARDS):
        col, nx = t[c['k']], nodes[n]
        dash = '' if c['solid'] else ' stroke-dasharray="3 9"'
        f.a(f'<path d="M{nx - 44} {ty}C{nx - 8} {ty} {nx} {ty + 24} {nx} {ty + 50}V{cy}" fill="none" stroke="{col}" stroke-width="4" stroke-linecap="round"{dash}/>')
        f.a(f'<circle cx="{nx - 44}" cy="{ty}" r="7.5" fill="{t["bg"]}" stroke="{t["trunk"]}" stroke-width="3.5"/>')
        f.lights(n)
        f.card(c, n, xs[n], cy, cw, ch)
        f.a(f'<circle cx="{nx}" cy="{cy}" r="8" fill="{col if c["solid"] else t["bg"]}" stroke="{col}" stroke-width="3.5"/>')
    for n, c in enumerate(CARDS):
        nx = nodes[n]
        f.program(n, t[c['k']], f'M84 {ty}H{nx - 44}C{nx - 8} {ty} {nx} {ty + 24} {nx} {ty + 50}V{cy}')
    f.rect(24, ty - 21, 76, 42, 21, t['trunk'])
    f.text(62, ty + 6.5, 'LLM', 18, t['inv'], 750, 'middle')
    # how the three relate
    mid = [x + cw / 2 for x in xs]
    top, by = cy + ch + 8, 574
    for n, s, k, tw in ((0, 'adds new operations', 'mc', 158), (1, 'applied to scientific models', 'bio', 210)):
        x1, x2, col = mid[n] + 8, mid[n + 1] - 8, t[k]
        link(f, col, f'M{x1:g} {top}V{by + 2}Q{x1:g} {by + 14} {x1 + 12:g} {by + 14}H{x2 - 12:g}Q{x2:g} {by + 14} {x2:g} {by + 2}V{top + 4}', (x2, top))
        w = tw + 32
        f.rect((x1 + x2) / 2 - w / 2, by, w, 28, 14, t['bg'])
        f.text((x1 + x2) / 2, by + 19.5, s, 16, col, 650, 'middle')
    return f.out()


def phone(t):
    W, cw, ch, gap = 380, 330, 360, 46
    cy0 = 178
    H = cy0 + 3 * ch + 2 * gap + 22
    f = Fig(t, W, H, LABEL)
    f.rect(1, 1, W - 2, H - 2, 16, t['bg'], t['line'], 1.5)
    f.rect(20, 22, 76, 42, 21, t['trunk'])
    f.text(58, 49, 'LLM', 18, t['inv'], 750, 'middle')
    f.text(110, 49, 'writes a program p.', 19, None, 700)
    for y, s in ((94, 'Running p writes a new capability'), (117, 'into a trained network, with no'), (140, 'gradient steps.')):
        f.text(40, y, s, 17.5, t['mut'], 500)
    tx, x = 20, 34
    ys = [cy0 + n * (ch + gap) for n in range(3)]
    f.a(f'<path d="M{tx} 80V{ys[2] + 22}" stroke="{t["trunk"]}" stroke-width="3.5" stroke-linecap="round"/>')
    for n, c in enumerate(CARDS):
        col, y = t[c['k']], ys[n]
        f.lights(n)
        f.card(c, n, x, y, cw, ch)
        f.a(f'<circle cx="{tx}" cy="{y + 37}" r="7" fill="{col if c["solid"] else t["bg"]}" stroke="{col}" stroke-width="3.2"/>')
        f.program(n, col, f'M{tx} 78V{y + 37}')
    for n, s, k, w in ((0, 'adds new operations', 'mc', 158), (1, 'applied to scientific models', 'bio', 210)):
        y = ys[n] + ch
        cx = x + cw / 2
        f.a(f'<path d="M{cx - w / 2 - 12:g} {y + 12}v18m-6 -7l6 7l6 -7" fill="none" stroke="{t[k]}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>')
        f.text(cx + 6, y + 28, s, 16, t[k], 650, 'middle')
    return f.out()


def both(draw):
    """One SVG that holds the light and the dark drawing and shows the one that fits."""
    light, dark = (draw(THEMES[k]) for k in ('light', 'dark'))
    cut = light.index('</style>\n') + len('</style>\n')
    body = lambda s: s[s.index('</style>\n') + len('</style>\n'):s.rindex('</svg>')]
    head = light[:cut].replace('<style>', '<style>.dark{display:none}@media (prefers-color-scheme:dark){.light{display:none}.dark{display:inline}}')
    return f'{head}<g class="light">\n{body(light)}</g>\n<g class="dark">\n{body(dark)}</g>\n</svg>\n'


def save(name, svg):
    open(f'{OUT}/{name}', 'w', encoding='utf8', newline='\n').write(svg)


for k in THEMES:
    save(f'map-{k}.svg', wide(THEMES[k]))
save('map-phone.svg', both(phone))
