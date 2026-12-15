// Offline scene and sprite source. All coordinates are in illustration units.
const { createCanvas, Path2D } = require('@napi-rs/canvas');
const fs = require('node:fs');
const path = require('node:path');
const art = path.resolve(__dirname, '../assets/resources/art');
const ink = '#392329', paper = '#fffcdf', honey = '#ffcf4e';
let c, canvas, seed = 724943;
const rand = n => n * ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
const pick = items => items[Math.floor(rand(items.length))];

function begin(w, h, scale) {
    canvas = createCanvas(Math.round(w * scale), Math.round(h * scale));
    c = canvas.getContext('2d');
    c.scale(canvas.width / w, canvas.height / h);
    c.lineJoin = c.lineCap = 'round';
}
function save(name) {
    fs.writeFileSync(path.join(art, `${name}.png`), canvas.toBuffer('image/png'));
}
function at(x, y, scale, angle, draw) {
    c.save(); c.translate(x, y); c.rotate(angle); c.scale(scale, scale); draw(); c.restore();
}
function pair(draw) {
    draw(-1); c.save(); c.translate(100, 0); c.scale(-1, 1); draw(1); c.restore();
}
function gradient(top, bottom, ...colors) {
    const g = c.createLinearGradient(0, top, 0, bottom);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
}
function paint(p, fill, line, width = 2) {
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (line) { c.strokeStyle = line; c.lineWidth = width; c.stroke(p); }
}
const shape = (p, ...style) => paint(new Path2D(p), ...style);
const line = (p, color, width) => shape(p, null, color, width);
function oval(x, y, rx, ry, ...style) {
    const p = new Path2D(); p.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); paint(p, ...style);
}
function box(x, y, w, h, r, ...style) {
    const p = new Path2D(); p.roundRect(x, y, w, h, r); paint(p, ...style);
}
function star(x, y, size, color = '#fffbd8', edge) {
    at(x, y, size / 10, 0, () => shape('M0 -12 Q1 -2 9 0 Q1 2 0 12 Q-1 2 -9 0 Q-1 -2 0 -12Z', color, edge, 1.6));
}
function flower(x, y, s, color = paper, stroke) {
    at(x, y, s, 0, () => {
        for (let i = 0; i < 5; i++) {
            c.rotate(Math.PI * 0.4);
            oval(0, -4.6, 3.9, 4.4, color, stroke, 1.15);
        }
        oval(0, 0, 3.9, 3.9, '#ffa521', stroke, 1);
        oval(-1, -1, 1.7, 1.35, '#fff386');
    });
}
function sprout() {
    shape('M48 17 Q30 17 28 3 Q45 0 48 17 M48 17 Q48 1 65 2 Q64 17 48 17Z', '#77c94a', ink, 2.3);
    line('M34 6 L46 15 M57 7 L49 14', '#d1f75c', 2);
}

// Round scallops, warm horns and little oval eyes read even in a 34 px cell.
function lamb(i = 0, expression = 'smile') {
    const shadow = ['#d1bcc0','#c8c2de','#c5d5df','#eabda2','#bcd7c5'][i];
    const wool = 'M17 36 C10 24 23 12 33 15 C36 3 55 0 62 12 C74 6 89 19 83 33 C94 36 96 48 90 56 C99 66 91 80 82 80 C80 92 65 96 57 91 Q46 100 34 91 C23 93 15 86 16 78 C6 74 4 61 11 54 Q3 42 17 36Z';
    shape(wool, shadow, ink, 4);
    shape('M16 38 Q12 25 27 19 Q55 7 78 18 L88 49 C92 69 78 72 76 73 Q75 87 58 85 Q46 94 36 84 Q25 87 21 74 Q7 68 15 52 Q9 43 16 38Z', '#fff9e7');
    pair(() => {
        shape('M21 41 Q12 34 3 44 Q3 61 23 58 L27 48Z', '#ffca8d', ink, 3.4);
        shape('M8 46 Q16 42 21 52 Q11 57 8 46Z', '#ee8b71');
        shape('M31 23 C13 11 4 29 11 41 Q15 49 24 44 Q17 32 33 33Z', '#b97037', ink, 3.3);
        shape('M11 34 C9 20 20 19 28 24 C17 23 14 37 19 43 Q14 44 11 34Z', '#ffd367');
        line('M15 24 L21 29 M10 32 L16 34', '#97502b', 1.8);
    });
    shape('M19 56 Q22 28 49 28 Q79 28 81 56 C87 87 13 88 19 56Z', '#e39568', ink, 3.3);
    shape('M21 55 Q23 39 48 39 Q75 36 79 54 C82 80 18 81 21 55Z', gradient(38, 75, '#ffc580', '#ffdda2'));
    shape('M23 43 Q27 51 40 46 Q51 55 64 44 Q74 48 80 43 L74 31 L28 30Z', '#efa16a');
    const fringe = 'M18 36 Q16 21 32 17 C36 1 56 1 63 14 C79 9 92 29 82 39 Q76 47 65 40 Q53 51 40 42 Q22 49 18 36Z';
    shape(fringe, shadow, ink, 2.9);
    shape('M19 33 Q18 23 33 18 C38 4 55 3 62 16 C79 11 85 29 79 35 Q75 39 64 34 Q53 46 40 37 Q23 44 19 33Z', '#fffef4');
    line('M44 39 C31 30 43 15 54 22 C62 28 53 35 48 30', '#be9382', 2.3);
    line('M27 28 Q29 24 35 24 M63 22 Q70 20 73 25', '#f2ddc1', 2.2);
    pair(side => {
        oval(29, 63, 6.4, 3.65, '#ff9481');
        line('M26 63 L27 61 M30 64 L31 62', '#ffe2c2', 1.2);
        if (expression === 'happy' || (i === 3 && side === -1 && expression === 'smile')) {
            line('M29 57 Q34 48 39 56', ink, 3.5);
        } else {
            oval(35, 55, 4.2, 6.6, ink);
            oval(35, 58.6, 2.6, 1.8, '#98503a');
            oval(35 + 1.1 * side, 52, 1.75, 1.95, '#fff');
        }
    });
    shape('M46 58 Q50 56 54 58 Q53 62 50 62 Q47 62 46 58Z', '#613134');
    if (expression === 'worried') {
        oval(50, 68, 4, 4.7, '#622637', ink, 1.6);
        oval(50, 70, 2.6, 1.7, '#ff7975');
        shape('M69 60 Q79 72 69 72 Q61 72 69 60Z', '#7ddbff', '#3a6876', 1.3);
    } else {
        if (expression === 'happy') shape('M43 65 Q50 66 57 65 Q50 80 43 65Z', '#ef6568', ink, 1.8);
        line('M42 64 Q45 69 50 63 Q54 69 58 64', ink, 2.5);
    }
    if (i === 1) flower(71, 23, 1.05, '#ff7776', '#692e31');
    if (i === 2) sprout();
    if (i === 3) {
        shape('M29 19 Q10 2 14 24 Q15 32 29 24 Q45 31 44 11 Q38 8 29 19Z','#f05946', ink, 2.4);
        oval(29, 21, 4.7, 5, honey, ink, 1.8);
    }
    if (i === 4) star(28, 26, 10, honey, '#8c542d');
}

function wolf(i = 0, grin = false) {
    const [fur, light, shade] = [
        ['#58648a','#929ec0','#343656'], ['#745879','#ad88a4','#47344e'],
        ['#437581','#79afaf','#2e425d'], ['#885655','#c48970','#542f41'],
        ['#4b4e69','#787f9f','#282943'],
    ][i];
    const rim = '#261e30';
    pair(() => {
        shape('M12 46 Q4 22 9 5 Q17 3 36 24Z', fur, rim, 4.2);
        shape('M15 36 L13 14 Q26 20 29 28Z', '#e4897a', rim, 2.2);
        shape('M12 30 L17 34 L21 27 L25 32 L18 42Z', '#ffd8b2');
        line('M12 8 L23 15',light,2.8);
    });
    const face = 'M12 45 Q16 22 37 20 L31 12 Q42 11 50 17 L54 8 L65 20 Q86 22 89 45 L97 55 L90 56 L97 68 L83 69 L87 77 L74 76 Q50 109 25 76 L13 77 L17 69 L3 68 L10 56 L3 55Z';
    shape(face, shade, rim, 4);
    shape('M13 46 Q18 23 40 22 L35 14 L51 20 L54 12 L64 22 Q82 23 87 46 L93 53 L84 54 L92 64 L72 62 L53 78 L26 66 L9 64 L16 53 L7 54Z',fur);
    shape('M15 46 Q16 24 41 22 L35 14 L51 20 L54 12 L64 22 Q78 23 84 37 L70 30 L73 34 L55 27 L44 37 L37 30 L23 36 L25 32Z',light);
    shape('M13 59 L27 62 L23 56 Q35 64 43 60 Q50 52 57 60 Q65 64 77 56 L73 62 L87 59 L78 67 L82 70 L70 70 Q50 98 30 70 L18 70 L22 67Z','#f9e5cf');
    shape('M16 60 L31 65 L29 61 Q37 65 43 62 Q51 57 58 62 L71 62 L66 67 L77 65 Q50 98 22 65Z','#fff8e7');
    pair(side => {
        shape('M22 39 L45 49 C39 66 16 57 22 39Z','#ffb22f',rim,2.5);
        shape('M23 45 L42 51 Q28 60 23 45Z','#ffe460');
        oval(35,50,3.3,5.8,rim); oval(34+side,48,1.35,1.5,'#fff');
        shape('M18 33 Q33 38 46 46 L45 51 L24 43Z',rim,rim,1.4);
        line('M27 32 L33 34',light,2.2);
    });
    shape('M42 59 Q50 56 58 59 Q59 65 50 68 Q41 65 42 59Z',rim);
    oval(48,60,3.6,1.3,'#9993aa');
    if (grin) {
        shape('M33 68 Q48 77 67 67 Q53 94 33 68Z','#6d2e3c',rim,2.2);
        shape('M43 77 Q51 73 58 78 Q50 84 43 77','#ff847b');
    } else line('M37 71 Q51 78 65 68',rim,2.6);
    shape('M55 72 L62 70 L59 78Z','#fff',rim,1.4);
    if (grin) shape('M38 71 L45 73 L41 78Z','#fff',rim,1.4);
    if (i % 2) line('M71 24 L65 34 M77 27 L72 34','#ffe6bb',2.3);
    if (i === 4) oval(13,35,4.5,5.5,null,honey,2.2);
}

function tree(i) {
    oval(53,85,41,11,'#41673465');
    shape('M41 59 L60 56 Q57 84 71 88 L54 87 L49 92 L29 89 Q43 83 41 59Z','#925134','#483028',3.6);
    line('M46 75 L43 84','#fda955',4);
    if (i===3) {
        oval(50,90,34,6,'#def6ff','#80b5d6',1.8);
        const branches='M49 81 Q55 61 46 39 L49 17 M48 44 L30 28 L26 17 M48 64 L23 52 L16 37 M23 52 L10 51 M51 55 L73 36 L76 19 M71 38 L87 32 M49 68 L77 59 L88 48';
        line(branches,'#49313b',10); line(branches,'#a46142',5);
        for (const [x,y,w] of [[23,46,17],[77,30,15],[41,29,11],[73,55,12],[47,12,8]]) {
            oval(x,y,w,6,'#b4dcfa','#6183a6',1.4); oval(x,y-2,w-1,5,'#fff');
        }
        star(60,27,4); star(26,68,5); return;
    }
    const [edge,shade,mid,light,shine,stroke] = [
        ['#345034','#579942','#9ad950','#cdf475','#faffae','#72ac39'],
        ['#204733','#147555','#32ae56','#86d942','#d8fa81','#228246'],
        ['#723525','#bd5020','#f89525','#ffd34d','#fff388','#db641f'],
    ][i];
    shape('M19 44 Q10 24 32 23 Q45 -6 65 19 Q87 15 84 38 Q105 52 87 66 Q84 80 60 74 Q37 88 23 73 Q-7 67 19 44Z',shade,edge,4);
    shape('M18 46 C15 32 24 25 34 25 Q48 0 65 21 Q82 20 81 39 Q99 52 78 62 Q70 64 61 60 Q46 78 31 62 Q8 70 16 52Z',mid);
    shape('M21 43 Q20 25 35 27 Q43 7 62 19 Q74 32 56 38 Q47 54 32 45 Q19 55 21 43Z',light);
    line('M32 34 Q33 30 38 30 M44 23 Q49 18 55 21',shine,4);
    line('M18 44 Q26 48 33 40 M44 53 Q54 57 60 47 M68 36 Q70 43 81 40 M68 60 Q77 65 84 56',stroke,2.3);
    if (i === 0) {
        for (const [x,y,s] of [[26,40,1],[46,58,1.1],[65,29,1],[75,57,.7],[43,25,.65],[21,62,.62]])
            flower(x,y,s,'#ffd7e6','#ba536b');
    } else if (i === 2) {
        for (const [x,y] of [[26,53],[60,32],[52,63],[77,53]]) at(x,y,1,0,()=>{
            oval(0,0,8,8.5,'#ed3930','#822924',2.3);
            shape('M0 -7 Q-10 -6 -10 -13 Q-2 -15 0 -7','#93bc36','#60501b',1.6);
            oval(-3,-3,2,2,'#ffecb8');
        });
        oval(19,89,7,3,mid,edge,1.5); oval(79,93,6,3,light,edge,1.5);
    }
}
function hut(i) {
    const roof = ['#eb5834','#d54a3d','#eb7934','#e8464e'][i];
    oval(50,86,48,10,'#53633766');
    box(15,36,70,51,4,'#bc7842',ink,3.8);
    box(20,37,60,44,2,'#ffdf96');
    box(64,15,12,22,1,'#bd6d49',ink,3);
    box(61,13,18,8,2,'#ffdd9b',ink,2.5);
    shape('M9 46 L41 11 Q50 5 59 11 L91 46 L87 53 L50 26 L13 53Z','#8c3929',ink,4);
    shape('M7 43 L41 9 Q50 4 59 9 L93 43 Q90 50 82 46 L50 20 L17 46 Q10 50 7 43Z',roof,ink,3.1);
    line('M14 41 L43 12 Q48 9 54 11','#ffb947',4);
    shape('M20 50 L50 22 L80 50 L75 53 L50 36 L24 54Z','#dd9049');
    shape('M35 86 L35 64 C35 42 65 42 65 64 L65 86Z','#7e4936',ink,3.2);
    shape('M41 86 L41 64 Q50 48 59 64 L59 86Z','#362932');
    shape('M50 46 L42 38 Q41 29 50 34 Q59 29 58 38Z','#ee4938',ink,1.9);
    pair(() => {
        box(20,54,10,15,3,'#ffbd2b','#743d30',2.5); line('M23 58 L23 64',paper,2);
        oval(15,79,12,9,'#5ea845','#304a29',3); oval(16,75,9,4,'#a8db49');
        flower(15,78,0.46);
    });
    box(30,83,40,8,2,'#fde2a8',ink,3);
}
function crate(i) {
    box(7,15,86,78,6,'#994e28',ink,4.5);
    shape('M7 22 L15 9 Q17 6 23 6 H77 Q83 6 85 9 L93 22Z','#ffcd68',ink,4);
    line('M28 10 L24 18 M73 10 L77 18','#c47d37',3);
    box(10,24,80,61,2,'#ec9844'); box(20,31,60,45,2,'#a14c27','#6f3523',3);
    for (let x = 22; x < 77; x += 15) box(x,34,12,41,1,'#c46a2a');
    for (const p of ['M19 29 L81 80','M80 29 L20 80']) {
        line(p,'#683323',15);line(p,'#ffcf74',10);line(p,'#ec913c',6);
    }
    for (const x of [16,84]) for (const y of [29,80]) {
        oval(x,y,4.6,4.6,'#763f27');oval(x-1,y-1,2.5,2.6,'#ffe798');
    }
    box(42,46,16,16,4,[honey,'#8ce2b1','#ff8068','#dcdceb'][i],ink,2.8);
}
const drawTrap = require('./paint-traps.cjs');
function pond(i) {
    const [deep,light] = [['#309eb3','#80e6c7'],['#168bc8','#52dded'],['#cbbba3','#e2d3b9'],['#65aadc','#c6f7ff']][i];
    c.fillStyle=gradient(0,100,deep,light,deep); c.fillRect(0,0,100,100);
    if (i===3) {
        const ice=c.createRadialGradient(46,54,5,46,54,67);
        ice.addColorStop(0,'#418ccb99'); ice.addColorStop(.7,'#ade3ff85'); ice.addColorStop(1,'#e7fbffdf');
        c.fillStyle=ice; c.fillRect(0,0,100,100);
        const cracks='M0 23 L17 27 L25 24 L38 36 L51 39 M25 24 L28 14 L35 8 M38 36 L35 46 L40 53 M83 100 L77 86 L79 79 L65 66 L61 56 M79 79 L93 73 M65 66 L54 68 L46 64';
        at(0,1,1,0,()=>line(cracks,'#4383ae88',1.6));
        line(cracks,'#ecffffda',1.2);
        line('M35 46 L27 43 L23 38 M77 86 L64 88 M17 27 L12 35 M93 73 L95 66','#e2fcffbb',.7);
        for(const [x,y,r] of [[72,27,3],[79,22,1.5],[74,17,1],[20,76,2],[24,70,1]])
            oval(x,y,r,r*.77,'#eaffff44','#edffffad',.8);
        return;
    }
    if (i===0) {
        for (const [x,y,s,stems] of [[27,52,.55,[[-6,.8,-.22],[5,1,.12]]],[73,75,.46,[[0,1,.24]]]]) at(x,y,s,0,()=>{
            oval(0,1,stems.length===1?13:20,4,null,'#cbffffa0',2.2);
            for(const [dx,h,a] of stems) at(dx,0,h,a,()=>{
                line('M0 0 Q-3 -23 1 -42','#685f51',3.5);
                line('M0 -1 Q-3 -23 1 -42','#d7c6a1',1.45);
                shape('M0 -31 Q-7 -35 -8 -44 L-4 -41 Q-6 -48 -2 -55 L0 -51 Q2 -59 10 -63 L8 -54 L12 -56 Q11 -48 7 -44 L11 -46 Q9 -36 0 -31Z',gradient(-62,-31,'#ffe2ec','#ff91bc','#dc5288'),'#984561',1.9);
                line('M0 -34 Q0 -46 7 -58 M0 -38 L-4 -44 M1 -42 L7 -48 M2 -47 L0 -52','#fffdf6',1.65);
            });
        });
    } else if (i===1) at(22,18.5,1,0,()=>{
        oval(28,47,28,12,'#166e9488');
        shape('M40 46 L56 44 C54 29 2 29 0 44 C-2 59 45 62 54 50Z',gradient(33,57,'#b7ec58','#56b345'),'#24734b',2);
        line('M28 45 L15 52 M28 45 L36 54 M28 45 L6 45','#cded78',1.4);
        oval(28,45,16,4,'#28623188');
        const rim='#215133';
        oval(28,34,17,12,'#79cf3a',rim,2.4); oval(28,39,12,6,'#edff9c');
        for(const x of [19,37]) {
            oval(x,25,7,8,'#fffced',rim,2); oval(x,26,3.7,4.6,ink); oval(x-1,24,1.4,1.4,'white');
            oval(x-1,36,3,1.8,'#ff9881');
        }
        line('M24 36 Q28 40 32 36',rim,1.7);
        for(const x of [18,38]) oval(x,44,4.5,2.7,'#99db45',rim,1.6);
    });
    else if (i===2) {
        for (const [x,y,s,body] of [[33,37,1,'#d97a49'],[68,64,-.78,'#83908a']]) at(x,y,Math.abs(s),0,()=>{
            if (s < 0) c.scale(-1,1);
            const edge='#715949';
            shape('M-7 0 Q-13 -6 -17 -6 Q-14 0 -17 6 Q-11 5 -7 0Z',body,edge,1.5);
            shape('M-9 0 Q2 -13 13 -1 Q14 2 9 5 Q0 10 -9 0Z',body,edge,1.6);
            line('M-3 -2 Q1 -5 5 -3','#ffedc5',1.9);
            oval(8,0,1.5,1.5,'#433836');
        });
    }
}
function obstacles() {
    for (const [i,season] of ['spring','summer','autumn','winter'].entries()) {
        begin(100,100,2.56); tree(i); save(i ? `tree-${season}` : 'obstacle-2');
        begin(100,100,2.56); pond(i); save(i ? `pond-${season}` : 'obstacle');
    }
    // Two identical periods allow a rolling UV window without wrap sampling.
    begin(200,100,2.56);
    for (const x of [0,100]) at(x,0,1,0,()=>{
        line('M7 11 Q18 8 29 11 M34 11 H39 M62 15 Q71 12 80 15 M15 84 Q22 82 31 84 M51 90 Q64 87 74 90 M80 90 H84','#edffffaa',2.8);
        line('M45 81 H56 M26 94 H36 M72 6 H91','#16689f55',2.5);
    });
    save('pond-waves');
}
function grassBlade(x, y, s, color) {
    at(x,y,s,0,()=>shape('M-8 -4 Q-4 -5 -2 -1 L-3 -9 Q2 -8 2 -2 Q6 -7 9 -5 L4 1 L-5 1Z',color));
}
function turf(i) {
    const base = ['#b6da80','#b5d77e','#b1d479'][i%3];
    box(0,0,100,100,5,'#93bd65');
    box(0,0,100,97,5,base);
    shape('M0 4 Q32 0 48 2 L89 0 H5 Q1 0 0 4Z','#d4eb91');
    for (let j=0;j<5;j++) oval(10+rand(80),8+rand(83),3+rand(7),1.4+rand(1.5),pick(['#a7cd73','#c4e58e']));
    grassBlade(12+rand(21),15+rand(60),0.78,'#95c062');
    grassBlade(74+rand(12),22+rand(62),0.6,'#cce98a');
    if (i===5 || i===8) flower(82,20,0.56,'#fffacc');
}

function grove(x,y,s,autumn = false) {
    const [outline, base, mid, light, shine] = autumn
        ? ['#795535','#c88132','#e6af3a','#f5d44c','#fff29a']
        : ['#325942','#388354','#64ae50','#94d057','#c8e968'];
    at(x,y,s,0,()=>{
        oval(10,29,47,23,'#405c3a48');
        shape('M-13 11 L12 11 Q12 32 24 41 L9 39 L0 47 L-10 42 L-23 43 Q-10 32 -13 11Z','#935537','#533828',2.8);
        line('M-6 21 Q-5 34 -11 38 M1 28 L0 40','#c68741',3.6);
        for (const [u,v,r] of [[-22,-5,30],[24,-4,27],[0,4,32],[-1,-24,32]]) {
            at(u,v,r/32,rand(0.8)-0.4,()=>{
                const p='M-32 -3 Q-35 -17 -20 -20 Q-16 -33 0 -31 Q19 -34 24 -18 Q37 -13 32 4 Q34 22 16 24 Q5 36 -10 28 Q-27 33 -29 16 Q-41 11 -32 -3Z';
                shape(p,base,outline,2.6);
                shape('M-31 -3 Q-33 -16 -19 -19 Q-15 -32 0 -30 Q20 -32 23 -17 Q35 -12 30 3 L24 13 L23 8 Q12 24 1 17 Q-14 25 -20 14 L-27 18 L-26 8 Q-36 9 -31 -3Z',mid);
                shape('M-29 -6 Q-31 -15 -18 -18 Q-11 -32 3 -28 Q16 -31 21 -17 L15 -16 Q13 -5 0 -6 Q-12 9 -19 -1 L-24 4 L-23 -4Z',light);
                line('M-12 -19 Q-7 -25 0 -23 M-22 -11 L-18 -13',shine,3.6);
                shape('M-9 5 L-3 9 L2 4 Q0 18 -9 5 M15 0 L20 3 L24 -1 Q24 11 15 0',base);
            });
        }
    });
}
function fence(x,y,count,s,angle) {
    at(x,y,s,angle,()=>{
        const end=count*46;
        for (let i=0;i<=count;i++) oval(i*46+5,3,16,5,'#54653242');
        for (const y of [-27,-14]) {
            box(-6,y,end+13,10,2,'#b36d39','#684129',2.2);
            box(-5,y+1,end+10,3,1,'#ffdb86');
        }
        for (let x=0; x<=end; x+=46) {
            box(x-6,-34,12,37,2,'#ba693b','#683920',2.6);
            box(x-5,-32,6,33,2,'#edaa55');
            box(x-7,-38,14,8,2,'#ffdd8f','#754125',1.8);
            oval(x,-22,2.3,2.3,'#5e4234');
            grassBlade(x+3,4,1.2,'#79b24f');
        }
    });
}
function mill(x,y) {
    at(x,y,1,0,()=>{
        oval(11,4,63,17,'#53764d5e');
        shape('M-44 0 L-27 -112 L27 -112 L44 0 Q4 12 -44 0Z','#ffe8b0','#624532',4);
        shape('M-33 -84 L26 -90 L41 -1 Q30 3 8 3 L17 -72 L-33 -76Z','#dbad6e');
        shape('M-44 -94 Q-32 -133 0 -149 Q32 -133 44 -94 Q3 -85 -44 -94Z','#e25933','#61392d',4);
        line('M-35 -100 Q-28 -120 -6 -137','#ffa245',6);
        box(-13,-42,26,46,10,'#6f4632','#462c29',3);
        line('M-7 -34 V-4 M-1 -35 V-2','#aa7047',2.5);
        oval(6,-15,3,3,honey);
        at(0,-92,1,-0.47,()=>{
            for(let i=0;i<4;i++) {
                c.rotate(Math.PI/2);
                shape('M0 -16 L16 -28 L16 -84 L0 -84Z','#fff9dc','#744432',3);
                for(let k=32;k<82;k+=16)line(`M1 -${k} h14`,'#c89652',2.5);
                line('M0 0 V-88','#643b2d',6);
                line('M-1 -12 V-86','#e9ad55',2);
            }
            oval(0,0,12,12,'#ad5733','#563126',3); oval(-1,-2,6,6,'#ffce59');
        });
    });
}
function landscape() {
    const scale = 1.5;
    begin(1536,768,scale);
    c.fillStyle='#b5d781'; c.fillRect(0,0,1536,768);
    for(let i=0;i<200;i++) {
        const x=rand(1536),y=rand(768),r=15+rand(90);
        at(x,y,r/80,rand(0.36)-0.18,()=>shape('M-73 0 Q-56 -24 -27 -18 Q0 -39 51 -20 Q104 9 40 18 Q-1 28 -27 17 Q-85 20 -73 0Z',pick(['#aecf77','#bbdb83','#a9cf77','#c1df85'])));
    }
    for(let i=0;i<1120;i++) {
        const x=rand(1536),y=rand(768);
        if(i%3) grassBlade(x,y,0.38+rand(0.62),pick(['#98c462','#94be5c','#d2e98d']));
        else oval(x,y,3+rand(8),1+rand(2),'#cde889');
    }
    // A winding orchard path; the board itself always occupies the quiet clearing.
    const trail='M-40 248 C241 414 372 332 570 279 S856 575 1068 435 S1324 352 1580 384';
    const branch='M760 832 Q762 530 653 345 C546 162 758 211 759 -30';
    for(const [col,w] of [['#a6be69',64],['#ecc47b',59],['#f6d894',52]]){
        line(trail,col,w);line(branch,col,w);
    }
    for(let j=0;j<195;j++) {
        const x=rand(1536),y=rand(740);
        const s=rand(0.6)+0.35;
        if(Math.abs(x-768)<140)continue;
        for(let k=0;k<4;k++) flower(x+rand(31),y+rand(13),s*0.56,pick(['#fff9c6','#fffdf1','#ffab67','#fbd350']));
    }
    const stream='M-28 487 C163 403 172 632 395 602 S689 707 784 699 C948 690 1031 538 1202 542 Q1382 553 1570 481';
    for (const [col,w] of [['#729d51',109],['#51894a',101],['#99704b',94],['#784d3a',81],['#b6fff0',74],['#4fc6d7',68],['#27a3ca',53]])line(stream,col,w);
    const bank = c.getImageData(0,0,canvas.width,canvas.height).data;
    for (let x=0;x<1536;x+=6+rand(10)) {
        for(let y=407;y<756;y+=12) {
            if (bank[4*(Math.floor(x*scale)+Math.floor(y*scale)*canvas.width)]!==39)continue;
            oval(x,y,2+rand(11),0.7+rand(1.3),pick(['#73dbe0','#47bdd9','#53c6de']));
        }
    }
    for (const [x,y,angle] of [[297,592,0.17],[757,697,0],[1312,538,-0.18]]) {
        at(x,y,1,angle,()=>{
            box(-41,-62,82,130,4,'#864b2c','#57402b',3);
            for(let i=0;i<10;i++) {
                const dy=i*13-64;
                box(-39,dy,78,12,2,i%2?'#d78844':'#e7a751','#754428',1.3);
                line(`M-36 ${dy+2} H35`,'#ffd586',2);
                for(const x of [-31,31])oval(x,dy+6,1.9,1.8,'#834b31');
            }
            for(const x of [-39,39]) {
                box(x-4,-75,8,130,1,'#efaf59','#824928',2.8);
                for(const dy of [-60,0,60]) {
                    box(x-7,dy-24,14,27,3,'#a05e36','#663823',2);
                    oval(x,dy-22,8,5,'#ffdc86','#663823',2.5);
                }
            }
        });
    }
    fence(335,210,5,1,0.16); fence(969,230,6,1,-0.13);
    fence(354,493,4,1,-0.09);fence(992,470,4,1,0.04);
    fence(500,585,3,1,0.07);fence(893,584,3,1,-0.11);
    for(const [x,y,s] of [[187,119,1.32],[397,193,0.97],[1128,189,1.33],[1245,166,0.86],[1360,215,1.53]])
        at(x-s*50,y-s*90,s,0,()=>hut(0));
    mill(290,302);mill(1260,304);
    for(const [x,y,s] of [[200,336,0.82],[205,410,0.7],[322,416,0.68],[414,377,0.8],[488,299,0.59],[469,561,1.1],[1008,319,0.9],[1123,345,0.57],[1248,414,0.75],[1356,387,1.2],[1394,413,0.72],[1476,436,0.8],[640,54,0.88],[889,30,1.2],[563,610,0.77],[929,615,0.7],[1099,504,0.93]])grove(x,y,s,x===1248||x===414||x===563);
    for(const [u,v,w,h,n] of [[-10,-12,1590,90,50],[-5,25,141,406,16],[1410,-20,171,384,17],[0,659,600,140,25],[922,639,641,146,29],[-24,548,198,254,18]]) {
        const trees=Array.from({length:n},()=>[u+rand(w),v+rand(h)]).sort((a,b)=>a[1]-b[1]);
        for(const [x,y] of trees)grove(x,y,rand(0.75)+0.77,rand(1)<0.16);
    }
    for(const [x,y] of [[563,178],[604,162],[935,174],[986,146],[540,442],[974,456],[550,555],[1004,559],[668,740],[851,763]]){
        grove(x,y,0.67+rand(0.32));
        flower(x-14,y+39,0.8,paper); flower(x-2,y+44,0.58,'#ffca38');
    }
    save('main-bg');
}

function leaves(x,y,s,a) {
    at(x,y,s,a,()=>{
        for(let i=0;i<5;i++)at(0,0,1-Math.abs(2-i)*0.08,(i-2)*0.62,()=>{
            shape('M0 3 Q-24 -15 -3 -39 Q22 -23 0 3Z',i%2?'#53ad4c':'#96d441','#31532d',2.6);
            shape('M-3 -36 Q-14 -16 0 0 Q-21 -14 -3 -36','#d6ed79');
            line('M0 0 L-2 -23','#49822e',2.4);
        });
    });
}
function head(x,y,size,a,draw) {
    at(x,y,size/100,a,()=>{ c.translate(-50,-50); draw(); });
}
function resultSheet(won) {
    const rows = won ? 5 : 10;
    begin(200*6,156*rows,won ? 1.5 : 1.25);
    for (let i=0; i<rows*6; i++) {
        const phase = (i%30)*Math.PI/15;
        const laugh = (1-Math.cos(phase*2))/2;
        const glance = (1-Math.cos(phase))/2;
        const grin = (1-Math.cos(phase-0.85))/2;
        const sway = Math.sin(phase);
        at(i%6*200,Math.floor(i/6)*156,1,0,()=>{
            if (i>=30) {
                const sob = (1-Math.cos(phase*3))/2;
                oval(100,147,46,5,'#74362336');
                at(100+2*sway,76+5*sob,1,0.045*sway,()=>{
                    c.scale(1+0.04*sob,1-0.06*sob);
                    head(0,0,135,0,()=>drawActor(c,'sheep',0,{cry:true,sob,phase}));
                });
                return;
            }
            oval(100,147,won?44-12*laugh:44,5,'#74362336');
            for (const [j,x,y] of [[0,26,60],[1,171,108],[2,33,115],[3,173,46]]) {
                const pulse = (1+Math.cos(phase*2+j*1.6))/2;
                star(x,y-12*pulse,4+8*pulse,j%2?honey:'#fff69c','#ac5c2a');
            }
            if (!won) {
                at(102-5*glance,88+3*glance-6*grin,1,0.04-0.18*grin,()=>{
                    head(0,0,128,0,()=>drawActor(c,'wolf',0,{glance,grin}));
                    at(3,-44,0.84,0.12+0.06*sway,drawCrown);
                });
                return;
            }
            at(100+sway*4,91-laugh*18,1,sway*0.10,()=>{
                c.scale(1.06-0.08*laugh,0.94+0.09*laugh);
                head(0,0,121,0,()=>drawActor(c,'sheep',0,laugh));
                at(0,-42-4*Math.sin(phase*2-0.6),0.84,-0.1+0.14*sway,drawCrown);
            });
        });
    }
    save(won?'hero-win':'hero-lose');
}
function drawCrown() {
        shape('M-27 14 L-34 -15 L-14 -4 L0 -23 L14 -4 L34 -15 L27 14Z',gradient(-20,14,'#fff487',honey,'#ff9b19'),ink,3.5);
        box(-28,10,56,8,4,'#ffae26',ink,3);
        shape('M0 -9 L7 0 L0 9 L-7 0Z','#ef3859',ink,2);
        oval(-1,-3,1.6,2,paper);
}
function hero() {
    begin(380,284,3);
    oval(190,251,143,18,'#30452940');
    for(const side of [-1,1]) {
        at(190,0,1,0,()=>{
            c.scale(side,1);
            shape('M50 146 L133 71 L126 99 L163 95 L121 145Z',honey,'#633526',3);
            leaves(126,161,1.36,0.75);
            line('M125 35 l15 -20 M139 49 l26 -8','#482d27',11);
            line('M125 35 l15 -20 M139 49 l26 -8','#ffdf4e',6);
            star(105,67,11,paper,'#93552d');
        });
    }
    head(190,110,207,-0.04,()=>wolf(0,true));
    fence(25,217,7,1.02,-0.02);
    head(85,177,140,-0.2,()=>lamb(1,'worried'));
    head(297,175,137,0.22,()=>lamb(2,'worried'));
    head(190,202,155,0.04,()=>lamb(0,'happy'));
    for (const side of [-1,1]) {
        leaves(190+side*123,242,1.22,side*0.79);
        leaves(190+side*93,257,0.78,side*0.84);
        flower(190+side*120,242,1.52,paper,'#623d25');
        flower(190+side*91,256,1.04,'#ff9164','#6b3728');
        star(190+side*159,108,13,'#fff696','#7e4d27');
    }
    save('hero-main');
    resultSheet(true);
    resultSheet(false);
    begin(100,100,3);
    lamb(2,'happy');
    oval(34,56,12,10,'#fff7bc50','#4b3835',2);oval(66,56,12,10,'#fff7bc50','#4b3835',2);
    line('M46 55 Q50 52 54 55','#4b3835',2.5);
    shape('M50 66 Q33 56 31 70 L23 72 Q30 83 50 71 Q70 83 77 72 L69 70 Q67 56 50 66Z','#fffef2','#825644',2.2);
    save('guide-grandpa');
}

function logo() {
    begin(336,154,3);
    leaves(46,93,0.92,-1.12);leaves(286,92,1,0.98);
    const word='狼来了';
    c.font='bold 84px Microsoft YaHei, sans-serif';
    c.textAlign='center'; c.textBaseline='middle';
    for(const [stroke,w,dy] of [['#412229',15,7],['#aa491f',9,5],['#451e20',10,0],['#fff7b3',2.2,0],[null,0,0]]) {
        [...word].forEach((glyph,i)=>at(168+(i-1)*89,55+Math.abs(i-1)*6+dy,1,[-0.13,-0.03,0.12][i],()=>{
            if(stroke) {
                c.strokeStyle=stroke;c.lineWidth=w;c.strokeText(glyph,0,0);
            } else {
                c.fillStyle=gradient(-30,37,'#fff8b0','#ffe94c','#ffaf22','#fd6f11');c.fillText(glyph,0,0);
            }
        }));
    }
    shape('M80 114 L39 111 L52 127 L45 143 L91 142 L112 131 L237 133 L251 143 L293 142 L285 127 L297 110 L248 115Z','#bc3925',ink,3.6);
    shape('M75 111 Q167 101 261 111 L255 147 Q167 141 81 147Z','#f55a30',ink,3.7);
    line('M80 115 Q167 106 256 115','#ffba47',3.2);line('M85 142 Q167 135 251 142','#c33124',3);
    for (const x of [101,235])star(x,127,7,honey);
    star(31,39,12,'#fffde1','#a46529');star(291,29,10,'#fffde1','#a46529');
    save('title-logo');
}

function panel(w,h,kind) {
    const [side, bevel, top, base] = {
        gold:['#b35b21','#ffe890','#ffde4c','#ff9a1e'],
        green:['#367033','#d9ff79','#a8e846','#5eb72d'],
        cream:['#a96a40','#ffe997','#fff4cc','#ffdf99'],
        scroll:['#a35732','#ffca63','#fff3ce','#ffebbb'],
        brown:['#3f2321','#b3713c','#73412e','#492326'],
        teal:['#184b47','#ffdc6b','#28886d','#146255'],
        blue:['#1a577e','#b6f6ff','#64d6f9','#338dce'],
    }[kind];
    box(1.6,2,w-3.2,h-4,12,side,ink,3.3);
    box(3.2,2.6,w-6.4,h-10,10,bevel);
    box(5.4,5.5,w-10.8,h-15,8,gradient(5,h-10,top,base));
    line('M7 13 Q7 7 14 7',kind==='brown'?'#df9651':'#fffad5',2.5);
    oval(w-8,11,1.4,2.3,bevel);
    if(kind==='scroll'||kind==='brown') {
        for(const x of [9,w-9])for(const y of [10,h-13]) {
            oval(x,y,2.6,2.6,'#703721');oval(x,y-0.6,1.9,1.7,'#ffd46a');
        }
    }
}
function ui() {
    for(const [name,kind] of Object.entries({
        'button-gold':'gold','button-green':'green','panel-gold':'cream','panel-green':'teal',
        'status-gold':'cream','status-green':'teal','modal':'scroll','dialog':'scroll','bar-dark':'brown',
    })) {
        begin(64,64,1);panel(64,64,kind);save('ui-'+name);
    }
    begin(64,64,1);c.fillStyle='#24172da0';c.fillRect(0,0,64,64);save('ui-overlay');
    begin(262,70,3);panel(262,70,'gold');
    for(const x of [25,237])star(x,32,9,'#fff5b6','#db7f1c');
    save('button-start');
    for(const name of ['home','replay','setting','last','next','undo']) {
        const wide=['last','next','undo'].includes(name), w=wide?80:42;
        begin(w,44.5,4);panel(w,44.5,({home:'gold',setting:'blue',next:'green',replay:'green'})[name]??'blue');
        at(w/2,20,1,0,()=>{
            if(name==='home')shape('M-13 -1 L0 -12 L13 -1 L11 2 L9 2 V10 H3 V3 H-3 V10 H-9 V2 L-11 2Z',paper,'#74341e',2.3);
            if(name==='setting') {
                shape('M-12 -4 H-7 L0 -10 V10 L-7 4 H-12Z',paper,'#213954',2.1);
                for(const k of [6,11]){
                    const p=`M${k-2} ${-k+3} q${k-1} ${k-3} 0 ${2*k-6}`;
                    line(p,'#235374',4.7);line(p,paper,2.8);
                }
            }
            if(name==='next'||name==='last') {
                if(name==='last')c.scale(-1,1);
                shape('M-13 -5 H-1 V-12 L14 0 L-1 12 V5 H-13Z',paper,'#34302c',2.2);
            }
            if(name==='undo'||name==='replay') {
                const p=name==='undo'?'M-6 -6 C8 -9 14 0 9 8 Q9 0 -6 2 V8 L-16 -2 L-6 -13Z':'M-9 -9 L-7 -6 C5 -17 18 -2 9 8 Q0 16 -9 8 L-5 4 C2 10 11 0 5 -4 Q1 -7 -3 -3 L0 0 L-11 2Z';
                shape(p,paper,'#34302c',2);
            }
        });
        save('button-'+name);
    }
}

const drawActor = require('./paint-cast.cjs');
if (process.argv.includes('--obstacles')) return obstacles();
const traps = [0,1,2,3].map(index => () => drawTrap(c,index));
if (process.argv.includes('--traps')) {
    traps.forEach((draw,i)=>{
        begin(100,100,2.56);
        draw();
        save(i ? `trap-${i+1}` : 'trap');
    });
    return;
}
if (process.argv.includes('--results')) {
    resultSheet(true);
    resultSheet(false);
    return;
}
for (const kind of ['sheep', 'wolf']) {
    for (let i = 0; i < 5; i++) {
        begin(100, 100, 2.56);
        drawActor(c, kind, i);
        save(i ? `${kind}-${i + 1}` : kind);
    }
}
if (process.argv.includes('--actors')) return;

for(const [name,draw,count] of [['box',crate,4],['trap',i=>traps[i](),traps.length],['village',hut,4],['grass-tile',turf,12]]) {
    for(let i=0;i<count;i++) {
        begin(100,100,name==='grass-tile'?1.28:2.56);
        draw(i);
        save(name+(i||name==='grass-tile'?`-${i+1}`:''));
    }
}
obstacles();
landscape();hero();logo();ui();
