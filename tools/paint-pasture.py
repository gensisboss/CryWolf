"""Paint the meadow atlas at a fixed pixel pitch. Requires Pillow."""
from math import sin, cos, pi
from pathlib import Path
from random import Random
from PIL import Image, ImageDraw

ART = Path(__file__).resolve().parents[1] / 'assets/resources/art'
rng = Random(3928)
ink, cream, gold = '#332c41', '#fff7d9', '#ffcc51'


def canvas(w=64, h=64):
    global image, d
    image = Image.new('RGBA', (w, h))
    d = ImageDraw.Draw(image)


def save(name, size=(128, 128)):
    image.resize(size, Image.Resampling.NEAREST).save(ART / (name + '.png'), optimize=True)


def oval(x, y, a, b, fill, edge=None, width=2):
    d.ellipse((x-a, y-b, x+a, y+b), fill, edge, width)


def rect(coords, fill, radius=0, edge=None, width=2):
    d.rounded_rectangle(coords, radius, fill, edge, width)


def poly(points, fill, edge=None, width=2):
    d.polygon(points, fill)
    if edge:
        d.line(points + [points[0]], edge, width, joint='curve')


def flower(x, y, petals):
    for u, v in [(0, -2), (-2, 0), (2, 0), (0, 2)]:
        oval(x+u, y+v, 1, 1, petals)
    rect((x-1, y-1, x, y), gold)


def actor():
    canvas()
    oval(32, 56, 23, 5, (24, 60, 46, 95))
    for x in (20, 37):
        rect((x, 47, x+7, 58), ink, 3)
        rect((x+2, 53, x+4, 54), '#9f7170')


def sheep(i):
    actor()
    scarf = ['#e35146', '#2b9cb9', '#a467c5', '#e98820', '#48ae84'][i]
    wool = [(17, 39, 9), (24, 44, 10), (37, 44, 10), (46, 39, 10),
            (46, 26, 9), (42, 17, 9), (32, 14, 10), (21, 16, 9), (14, 25, 9)]
    for offset, color in [(3, ink), (0, '#d5c2ae')]:
        for x, y, r in wool:
            oval(x, y, r+offset, r+offset, color)
    for x, y, r in wool:
        oval(x-1, y-2, r-1, r-1, '#fffdf0')
    poly([(21, 43), (4, 48), (10, 50), (6, 56), (26, 51)], scarf, ink)
    rect((16, 38, 49, 51), scarf, 6, ink)
    oval(34, 50, 5, 5, gold, ink)
    rect((33, 52, 35, 53), ink)
    for x in (11, 53):
        oval(x, 28, 9, 6, '#965e54', ink)
        oval(x, 29, 5, 3, '#efac88')
    rect((14, 14, 50, 46), '#db936d', 14, ink, 3)
    rect((18, 21, 46, 43), '#ffcc99', 11)
    for x in (21, 43):
        oval(x, 36, 4, 2, '#f38a7b')
    for x in (24, 40):
        oval(x, 31, 2, 4, ink)
        d.point((x, 29), cream)
    poly([(29, 35), (35, 35), (32, 38)], ink)
    d.line([(29, 39), (32, 40), (35, 39)], ink, 1)
    for offset, color in [(2, ink), (0, '#fffdf0')]:
        for x, y, r in [(21, 15, 7), (32, 13, 9), (43, 15, 7)]:
            oval(x, y, r+offset, r+offset, color)
    d.arc((28, 9, 36, 17), 10, 201, '#dfcbb6', 2)
    if i % 2:
        flower(43, 13, scarf)


def wolf(i):
    actor()
    fur = ['#53617c', '#715574', '#476774', '#805356', '#435375'][i]
    for x in (6, 43):
        poly([(x, 4), (x+14, 11), (x+16, 27), (x+2, 26)] if x < 20 else
             [(x+15, 4), (x+1, 11), (x-1, 27), (x+13, 26)], fur, '#212137', 3)
        poly([(x+4 if x < 20 else x+11, 11), (x+4, 21), (x+11, 18)], '#ef8b7c')
    poly([(6, 24), (20, 13), (26, 13), (23, 7), (35, 12), (44, 12), (56, 22),
          (56, 32), (62, 38), (55, 40), (59, 46), (47, 46), (40, 54), (23, 54),
          (16, 46), (5, 46), (9, 40), (2, 38), (7, 32)], fur, '#212137', 3)
    poly([(10, 35), (24, 38), (32, 32), (40, 38), (54, 35), (48, 42),
          (40, 46), (37, 51), (26, 51), (20, 45), (14, 42)], '#dce3df')
    for x, sign in [(21, 1), (43, -1)]:
        oval(x, 30, 6, 5, '#ffbb40', '#222038')
        rect((x-1, 28, x+1, 32), ink)
        d.line((x-sign*8, 22, x+sign*7, 29), '#211e33', 4)
    oval(32, 40, 6, 4, '#212137')
    rect((29, 38, 32, 38), '#94a1b9')
    d.line((24, 44, 31, 46, 39, 44), ink, 2)
    poly([(36, 46), (40, 45), (38, 49)], '#ffffff')


def village(i):
    canvas()
    oval(32, 55, 30, 6, (29, 62, 44, 100))
    roof = ['#e45339', '#de6334', '#c64255', '#cd4831'][i]
    for x in (4, 48):
        rect((x, 38, x+11, 54), '#fff1bd', 2, ink)
        d.line((x+5, 40, x+5, 52), '#975945', 2)
    rect((11, 25, 53, 57), '#a66442', 3, ink, 3)
    rect((17, 29, 47, 53), '#ffdc8a')
    rect((41, 8, 50, 24), '#edaf65', 1, ink)
    poly([(3, 31), (29, 5), (35, 5), (61, 31), (57, 35), (32, 17), (7, 35)], roof, ink, 3)
    d.line([(8, 29), (31, 7), (41, 16)], '#ffa54c', 3)
    poly([(14, 31), (32, 16), (50, 31)], '#ffdc8a')
    rect((23, 34, 41, 58), '#6f4140', 8, ink, 2)
    rect((26, 41, 38, 56), '#442d3b')
    rect((22, 54, 42, 57), '#ffbf53')
    rect((20, 58, 44, 60), cream)
    for x in (17, 46):
        rect((x-3, 36, x+3, 45), '#ffed68', 2, '#754034')
    d.line((28, 26, 32, 30, 36, 26), '#bd413a', 4)
    for x in (9, 54):
        oval(x, 52, 7, 5, '#499254', '#244537')
        flower(x, 50, cream)


def trap(i):
    canvas()
    oval(32, 34, 30, 25, '#b23940', '#552637', 3)
    oval(32, 32, 28, 22, '#fc7155')
    oval(32, 33, 24, 18, '#391f36', '#78243b')
    for x in range(14, 52, 9):
        y = abs(x-32)//4
        poly([(x-4, 19+y), (x+4, 19+y), (x, 27+y)], '#f6bfa1')
        poly([(x-4, 47-y), (x+4, 47-y), (x, 38-y)], cream)
    rect((25, 17, 39, 45), '#ba2940', 6)
    rect((29, 20, 35, 34), '#ffe675', 1)
    rect((30, 37, 34, 41), '#ffe675')
    for x in (6, 58):
        oval(x, 32, 2, 2, [cream, gold, '#ffac89', '#f4b5d3'][i])


def box(i):
    canvas()
    rect((5, 5, 59, 60), '#834333', 5, ink, 3)
    rect((9, 8, 55, 53), '#e48a3c', 2, '#ffda74')
    rect((14, 14, 50, 49), '#b75b32', 1, '#713937')
    for x in (22, 32, 42):
        d.line((x, 15, x, 47), '#713937', 2)
    for a, b in [(14, 48), (48, 14)]:
        d.line((14, a+2, 50, b+2), '#763734', 9)
        d.line((14, a, 50, b), '#ffd777', 7)
        d.line((14, a+1, 50, b+1), '#e79845', 4)
    for x in (11, 53):
        for y in (11, 51):
            oval(x, y, 2, 2, ink)
    oval(32, 31, 5, 5, [gold, '#95d5cb', '#e46551', '#ede6cb'][i], ink)


for name, paint, count in [('sheep', sheep, 5), ('wolf', wolf, 5), ('village', village, 4),
                           ('trap', trap, 4), ('box', box, 4)]:
    for i in range(count):
        paint(i)
        save(name + (f'-{i+1}' if i else ''))


for i in range(12):
    canvas()
    rect((0, 0, 63, 63), '#70ae66', 5)
    rect((0, 0, 63, 60), '#cfeb8d', 5)
    rect((1, 2, 62, 60), ['#acda7b', '#b5dd79', '#b8df82'][i % 3], 4)
    for _ in range(11):
        x, y = rng.randrange(4, 57), rng.randrange(6, 58)
        rect((x, y, x+rng.randrange(2, 6), y+1), rng.choice(['#a2d175', '#c5e686']))
    for x, y in [(9, 14), (49, 50)]:
        x += rng.randint(-3, 3)
        d.line((x-3, y-2, x, y+1, x+2, y-3), '#91c56b', 2)
    if i in (1, 5, 9):
        flower(53, 10, ['#fff7c4', '#f8d475', '#fffce4'][i//4])
    save(f'grass-tile-{i+1}')

canvas()
rect((0, 0, 63, 63), '#386a6f', 6)
rect((2, 4, 61, 61), '#4798b4', 5)
rect((3, 9, 60, 61), '#60c6cd', 6)
for x, y in [(8, 15), (28, 24), (16, 47), (38, 51), (7, 34), (39, 10)]:
    d.line((x, y, x+8, y, x+10, y-2, x+18, y-2), '#beefe1', 2)
    d.line((x+7, y+4, x+12, y+4), '#429db2', 2)
for x, y, r in [(15, 27, 7), (44, 39, 11), (35, 32, 6)]:
    oval(x, y+2, r, r//2, '#36776f')
    d.pieslice((x-r, y-r//2, x+r, y+r//2), 35, 350, '#a1d868')
flower(43, 35, '#fff9de')
save('obstacle')
canvas()
oval(32, 56, 26, 6, (29, 66, 53, 110))
rect((23, 29, 41, 58), '#75402e', 3, ink)
rect((28, 40, 32, 55), '#be7640')
for y, radius in [(46, 28), (33, 22), (21, 16)]:
    poly([(32, y-23), (32+radius, y-4), (32+radius-2, y+2), (32, y+5),
          (34-radius, y+2), (32-radius, y-4)], '#187060', '#183f40', 3)
    poly([(32, y-20), (29+radius, y-4), (39, y-2), (32, y+1),
          (26, y-4), (37-radius, y-3)], '#3e9e65')
    d.line((39-radius, y-5, 32, y-19), '#9bd96b', 3)
save('obstacle-2')


def pine(x, y, h, shade, light):
    rect((x-1, y-h//2, x+1, y), shade)
    for j in range(3):
        apex = y-h+j*h//5
        base = apex+h//2
        a = h*(4+j)//23
        poly([(x, apex), (x+a, base), (x, base-1), (x-a, base)], shade)
        poly([(x, apex+1), (x-1, base-3), (x-a, base)], light)


def landscape():
    # Keep the village within the central crop on portrait phones.
    canvas(1008, 504)
    mid = 364
    for y in range(270):
        f = min(1, (y//6)*6/220)
        d.line((0, y, 1007, y), tuple(int(a+(b-a)*f) for a, b in zip((83, 175, 211), (255, 234, 177))))
    oval(755, 114, 34, 34, '#fff4b7')
    for x, y, r in [(373, 63, 20), (622, 90, 19), (429, 141, 17), (516, 168, 10),
                    (383, 180, 20), (627, 156, 13), (259, 113, 24), (91, 68, 29), (862, 123, 33), (973, 57, 24)]:
        for shift, col in [(4, '#c1e6db'), (0, '#fffae0')]:
            for offset, size in [(-2, .42), (-1, .87), (0, 1.2), (1, .8), (2, .34)]:
                oval(x+offset*r, y-int(size*r*.6)+shift, int(r*size*1.4), int(r*size*.73), col)
            rect((x-3*r, y+shift-2, x+3*r, y+shift+1), col)
    for x, y, w in [(70, 135, 161), (310, 155, 175), (434, 152, 115), (581, 163, 130), (897, 148, 191),
                    (187, 128, 190), (484, 193, 98), (372, 171, 106), (718, 177, 134), (995, 107, 209)]:
        color, shadow = ('#8ebaca', '#6599ad') if x in [70, 310, 434, 581, 897] else ('#6499a6', '#467d93')
        poly([(x-w, y+w), (x-24, y+21), (x-17, y+19), (x, y), (x+w, y+w)], color)
        poly([(x, y), (x+7, y+22), (x+1, y+28), (x+36, y+w), (x+w, y+w)], shadow)
        poly([(x-19, y+20), (x, y), (x+22, y+22), (x+10, y+17), (x+2, y+19), (x-4, y+12)], '#e7f4da')
    for band, color in enumerate(['#508b86', '#37716a', '#7bb46a', '#aacc6d', '#85bb64', '#65a559']):
        for x in range(1008):
            y = int(237+band*23 + 17*sin((x-mid)*.016+band*2) + 9*cos(.037*(x-mid)+band))
            d.line((x, y, x, 503), color)
            if band < 2 and x % 5 == 0:
                pine(x, y+3, rng.randint(10, 29), color, color)
    for y in range(278, 504):
        x = int(mid+141+44*sin((y-294)/30))
        a = 3+(y-278)**2//880
        d.line((x-a-2, y, x+a+2, y), '#bc9854')
        d.line((x-a, y, x+a, y), '#f4cf83')
        if y % 3 == 1:
            xx = rng.randint(x-a, x+a)
            d.line((xx, y, xx+4, y), '#ffe296')
    for x, y in [(240, 290), (264, 295), (325, 286), (412, 268), (437, 262), (458, 271),
                 (608, 286), (721, 291), (750, 298), (767, 287), (799, 293)]:
        rect((x-10, y-14, x+10, y), '#f9da9d', 0, '#794b43', 1)
        rect((x-4, y-8, x, y), '#724541')
        rect((x+4, y-9, x+7, y-5), '#fffac4')
        poly([(x-14, y-12), (x-4, y-24), (x+5, y-24), (x+14, y-12)], '#c2583d', '#733d34', 1)
        d.line((x-12, y-13, x-4, y-23, x+4, y-23), '#ffad52', 2)
    for x in [201, 832]:
        poly([(x-21, 301), (x-14, 239), (x+14, 239), (x+21, 301)], '#f9e2a8', '#784438')
        poly([(x-22, 242), (x, 221), (x+22, 242)], '#ce5338', '#784438')
        rect((x-5, 281, x+5, 300), '#60383b', 3)
        for j in range(4):
            angle = j*pi/2+x/72
            def at(a, b):
                return (int(x+a*cos(angle)-b*sin(angle)), int(249+a*sin(angle)+b*cos(angle)))
            d.line((at(0, 0), at(45, 0)), '#663d36', 3)
            poly([at(11, 1), at(46, 1), at(46, 10), at(14, 6)], cream, '#93573f', 1)
        oval(x, 249, 5, 5, '#f3af4d', '#673631')
    for x, y in [(396, 303), (372, 313), (589, 313), (617, 328), (639, 324), (374, 390), (632, 411),
                 (98, 342), (130, 318), (288, 330), (311, 340), (873, 343), (901, 360), (703, 357), (680, 370)]:
        pine(x, y, rng.randint(52, 94), '#235c52', '#397e55')
    for side in (1, -1):
        for i in range(-20, 6):
            x, y = (364 if side == 1 else 643)+side*i*18, 391-int(30*sin(i*.2))
            for dy in (0, 10):
                d.line((x, y+dy, x+side*18, y+dy-6), '#764e37', 6)
                d.line((x, y+dy-2, x+side*18, y+dy-8), '#edb660', 2)
            rect((x-3, y-8, x+3, y+17), '#aa6839', 1, '#643f31', 1)
            rect((x-2, y-7, x+2, y-5), '#ffce75')
    for _ in range(3200):
        x, y = rng.randrange(1008), rng.randrange(310, 504)
        if abs(x-mid-141-44*sin((y-294)/30)) < 8+(y-278)**2/880:
            continue
        d.line((x-2, y-1, x, y+1, x+2, y-2), rng.choice(['#b8d964', '#4c9152', '#9bce61']), 1)
        if y > 357 and rng.random() < .16:
            flower(x, y-2, rng.choice([cream, '#f98768', '#ffe36a']))
    for y, color, sun in [(459, '#26745a', '#489554'), (500, '#1d5250', '#2d7c52')]:
        for x in range(-10, 1030, 11):
            r = rng.randrange(12, 31)
            yy = int(y+40*sin((x-mid)*pi/280))
            oval(x, yy, r, r, sun)
            oval(x, yy+7, r, r, color)
            if x % 2: flower(x, yy-r+5, cream)
    save('main-bg', (2016, 1008))


landscape()


def panel(w, h, face, rim, side, radius=10):
    canvas(w, h)
    rect((0, 0, w-1, h-1), side, radius, ink, 3)
    rect((3, 3, w-4, h-8), rim, radius-2)
    rect((5, 6, w-6, h-9), face, radius-4)
    rect((8, 4, 14, 5), cream)
    rect((w-10, h-12, w-8, h-11), rim)


for kind in ('panel', 'button', 'status'):
    panel(64, 64, '#ffdfa1' if kind != 'button' else '#ffc250', '#fff3b5', '#ba633b')
    save('ui-'+kind+'-gold', (64, 64))
    panel(64, 64, '#196459' if kind != 'button' else '#147864', '#6dc693', '#123f46')
    save('ui-'+kind+'-green', (64, 64))
for kind in ('modal', 'dialog'):
    panel(64, 64, '#fff0ca', '#fffce3', '#b66344', 12)
    rect((7, 8, 56, 51), None, 5, '#e9b66e', 1)
    save('ui-'+kind, (64, 64))
panel(64, 64, '#224653', '#498077', '#182d3d')
save('ui-bar-dark', (64, 64))
canvas()
rect((0, 0, 63, 63), (14, 31, 49, 148))
save('ui-overlay', (64, 64))

for icon in ['next', 'last', 'undo', 'home', 'replay', 'setting']:
    wide = icon in ('next', 'last', 'undo')
    w = 80 if wide else 42
    panel(w, 44, '#20665e' if icon != 'next' else '#248559', '#81d497', '#153846', 9)
    x = w//2
    if icon in ('last', 'next'):
        sign = 1 if icon == 'next' else -1
        poly([(x+a*sign, 21+b) for a, b in [(-12, -3), (0, -3), (0, -10), (13, 0),
             (0, 10), (0, 3), (-12, 3)]], cream)
    elif icon == 'home':
        poly([(8, 20), (21, 9), (34, 20), (30, 20), (30, 30), (24, 30),
              (24, 23), (18, 23), (18, 30), (12, 30), (12, 20)], cream)
    elif icon == 'setting':
        poly([(9, 17), (14, 17), (21, 11), (21, 30), (14, 24), (9, 24)], cream)
        for r in (7, 12):
            d.arc((20-r, 20-r, 20+r, 20+r), -49, 49, cream, 2)
    elif icon == 'undo':
        d.arc((x-9, 14, x+13, 38), 255, 374, cream, 5)
        poly([(x-14, 16), (x-1, 7), (x-1, 26)], cream)
    else:
        d.arc((10, 10, 32, 31), -133, 174, cream, 5)
        poly([(10, 9), (10, 20), (22, 20)], cream)
    save('button-'+icon, (320 if wide else 168, 178))
