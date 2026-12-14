const {Path2D}=require('@napi-rs/canvas');
let c;const k='#362334',w='#fffdf2',p='#ffad92',g='#ffbf39',b='#343047';
function paint(a,f,s=k,t=3){if(f){c.fillStyle=f;c.fill(a)}if(s){c.strokeStyle=s;c.lineWidth=t;c.stroke(a)}}
const P=(a,...v)=>paint(new Path2D(a),...v),L=(a,s=k,t=2)=>P(a,null,s,t),O=(x,y,r,h,...v)=>{let a=new Path2D;a.ellipse(x,y,r,h,0,0,7);paint(a,...v)},D=(x,y,r,f)=>O(x,y,r,r,f,null),M=f=>{f();c.save();c.translate(100,0);c.scale(-1,1);f();c.restore()},G=(a,b,y=20,z=85)=>{let l=c.createLinearGradient(0,y,0,z);l.addColorStop(0,a);l.addColorStop(1,b);return l};
function eye(x,y,r=5,h=7,col='#93482c'){O(x,y,r,h,k,null);O(x,y+h*.54,r*.68,h*.28,col,null);D(x-r*.28,y-h*.4,r*.35,'white')}
function wool(a,f=w,s='#d7cddd'){for(let [r,col] of [[3,k],[0,s],[-1,f]])for(let [x,y,h] of a)D(x,y+(r<0?-2:0),h+r,col)}
function smile(y,light=false){let t=light?w:k;P(`M46 ${y}q4 -2 8 0q-4 7 -8 0`,t,null);L(`M44 ${y+5}q3 4 6 -1q3 5 6 1`,t,1.9)}
function cheeks(x,y){M(()=>{O(x,y,5,2.7,'#ff8f80',null);L(`M${x-2} ${y}l1 -1m2 1l1 -1`,'#ffe2b6',1)})}
const sheep=[(laugh)=>{
// Cloud runner
M(()=>{P('M30 42Q6 29 3 40Q4 55 27 56',p);P('M25 34Q10 22 20 6Q25 19 39 23Z',G(g,'#af5721',5,32));L('M18 16l6 3M19 24l10 2','#985126')});
wool([[29,57,17],[33,72,14],[50,78,14],[68,71,15],[72,56,16]]);
O(50,54,31,28,G('#f2a15c','#ffe1b0'));cheeks(29,63);
if (laugh === undefined) { M(()=>eye(36,55,5.4,7.6));smile(62); }
else if (laugh.cry) {
    const { sob, phase } = laugh;
    M(()=>{
        L('M28 50 Q35 50 40 45',k,2.8);
        P('M30 58 Q35 62 40 57 L35 76 Q31 83 26 76Z','#69d7ff','#37749c',1.3);
        L('M32 62 L29 73','#ebffff',2);
        L(`M28 ${53-sob} L41 57 L29 60`,k,3.4);
    });
    P('M46 59 Q50 57 54 59 Q50 66 46 59',k,null);
    P(`M39 74 Q50 ${55-5*sob} 61 74 Q61 ${78+sob*3} 50 76 Q39 ${78+sob*3} 39 74Z`,'#822f47',k,2);
    O(50,73,5,1.5+sob,'#ff969b',null);
    for (const side of [-1,1]) {
        const t = (phase/Math.PI+(side>0?0.5:0))%1;
        c.save();c.translate(50+side*(24+32*t),58-54*t+63*t*t);
        c.rotate(-side*1.1);c.scale(Math.sin(Math.PI*t),Math.sin(Math.PI*t));
        P('M0 -9 C-16 9 15 9 0 -9Z','#65d7ff','#32638b',1.6);
        D(-2,0,1.6,w);c.restore();
    }
}
else {
    M(()=>L(`M29 57 Q36 ${45-laugh*3} 42 56`,k,3.8));
    P('M46 59 Q50 57 54 59 Q50 66 46 59',k,null);
    P(`M40 64 Q50 67 60 64 Q50 ${78+10*laugh} 40 64Z`,'#9e3546',k,2);
    O(50,69+4*laugh,4,1.5+laugh,'#ff8983',null);
}
wool([[29,33,11],[43,24,14],[61,28,13],[73,35,9],[46,34,11]]);L('M41 37C32 27 52 18 53 30Q53 36 46 32','#c39f84',2.5);
P('M25 77Q50 89 75 77L69 87L50 96L29 87Z','#15b7c7');L('M35 84L50 90L64 84','#abffff');
},()=>{
// Twin peach buns and silky ears
M(()=>{wool([[21,24,14],[14,32,8],[29,17,9]],'#ffbecd','#dd7499');P('M26 40C-2 46 4 92 17 84Q30 76 28 45Z','#ffc099');P('M20 52Q8 70 15 79Q21 78 20 52','#ed837d',null)});
O(50,54,31,37,G('#fff8de','#ffbbcd'));O(50,57,26,25,'#ffdbb4',k,2.5);cheeks(32,67);M(()=>{eye(38,58,5.5,7,'#a63d76');L('M32 52l4 3',k,2.6)});smile(65);
P('M20 54Q14 23 47 18Q81 12 81 49Q70 51 60 36Q52 50 36 46L42 39Q33 49 20 54Z',G(w,'#ffc5d4',20,52));L('M34 33Q44 24 56 26',w,4);
M(()=>{O(23,38,7,6,'#df3763',k,2);D(22,37,2,w)});
},()=>{
// Broad ram
M(()=>{O(24,48,21,28,'#a85632');O(24,45,16,21,'#ffc14b',k,2);L('M24 60C5 54 14 29 26 38Q34 47 23 49','#713629',4);L('M9 30l6 5M20 22l1 7M5 46l5 1','#723328',2.4)});
P('M22 39Q50 22 78 39L80 69Q79 87 67 87H33Q20 87 20 69Z',G('#945039','#d88a51'));
wool([[30,29,10],[42,25,12],[59,25,12],[71,30,9]],'#fff0ba','#e89e54');
M(()=>{L('M29 45l13 5',k,4);eye(36,56,4,5);P('M22 58Q3 55 4 64Q14 76 23 67','#ffbd73',k,2.5)});
O(50,72,20,12,'#ffca83',k,2);smile(67);L('M33 32h34','#d74132',6);L('M36 31h28','#ff9260',1.5);
},()=>{
// Ink lamb
wool([[22,42,16],[27,27,15],[44,22,17],[63,24,15],[78,37,14],[80,54,14],[71,70,15],[53,78,15],[34,76,14],[20,63,14]],'#564466','#352944');
M(()=>{P('M27 47Q7 31 3 44Q4 55 24 58','#915971');P('M28 34Q16 21 25 12L41 30Z',g)});
O(50,56,28,25,G('#67455b','#392b45'));wool([[33,34,9],[45,29,12],[59,30,10],[68,36,8]],'#78638b','#554268');
M(()=>{O(36,56,12,12,'#ffebbb',k,2.6);eye(37,56,4,6);L('M28 52l4 -4','white',2)});L('M48 55h4',g,3);smile(67,true);
P('M49 30Q26 26 33 6Q50 8 49 30Q53 8 72 9Q69 29 49 30Z','#82df70',k,2.5);L('M49 30L40 16M49 30L61 17','#29865c');
},()=>{
// Alpine kid
M(()=>{P('M30 39Q13 26 10 4Q29 12 40 35Z','#dc9960');L('M16 17l7 -2M20 25l10 -4','#794035',2.4);P('M30 47Q17 31 3 33Q5 54 29 55','#ffb684')});
P('M26 34Q50 19 74 34L79 58L73 54L78 69L68 65L68 78L60 76L50 95L39 76L31 80L32 66L22 71L27 54L20 59Z','#bcebea');
P('M29 44Q50 25 71 44Q66 80 50 81Q33 80 29 44Z','#fff2d4');M(()=>eye(39,57,3.5,6));smile(65);
P('M24 49Q19 30 40 25Q43 9 62 6L58 17Q74 11 79 21L69 26Q82 32 73 48L60 35Q54 48 39 50L43 40Z',G('#fcffff','#8edce1',9,50));L('M36 33Q45 29 51 22',w,3);
}];
function nose(x,y,r){O(x,y,r,r*.64,k,null);O(x-r*.24,y-r*.26,r*.39,r*.14,'#998ca1',null)}
function glare(x,y){O(x,y,9,7,g,k,2);eye(x+2,y,3,5);L(`M${x-10} ${y-8}l19 8`,k,4)}
const wolves=[(laugh)=>{
P('M12 45L7 5L34 24L45 22L40 13L57 21L65 15L63 24L89 6L86 42L97 56L85 55L95 68L76 69L50 93L24 69L5 68L14 55L3 56Z',G('#92a7cd','#434a72'));
M(()=>{P('M15 19L28 30L16 38Z',p,k,2);if(laugh===undefined)glare(33,49)});
P('M15 59L38 64Q50 49 62 64L85 59L50 90Z',w,null);
if(laugh===undefined){nose(50,63,9);L('M36 70Q47 80 65 68',k,2.8);P('M55 73L62 70L60 79Z',w,k,1.5);}
else {
    const { glance, grin } = laugh;
    for (const side of [-1,1]) {
        c.save();
        c.translate(50,0); c.scale(side,1);
        const lid = 41 + 5*glance - (side === 1 ? 5*grin : 0);
        const eyeShape = new Path2D(`M5 51 L29 ${lid} Q24 63 5 51Z`);
        paint(eyeShape,G('#ff9833','#fff577',40,55),k,2.2);
        c.save(); c.clip(eyeShape);
        const x = 16-side*5*glance;
        O(x,49,3.5,7,k,null); D(x+1,49,1.1,w);
        c.restore();
        P(`M4 52 Q16 ${lid-6} 33 ${lid-6} L28 ${lid+2} L5 53Z`,k,null);
        c.restore();
    }
    nose(50,59,8);
    const corner = 65-8*grin;
    P(`M33 68 Q54 75 74 ${corner} Q57 ${85+6*grin} 33 68Z`,k,k,1.8);
    P(`M42 71 Q56 73 70 ${corner+3} Q55 ${79+4*grin} 42 71Z`,w,null);
    P(`M57 ${70-grin*2} L66 ${68-grin*4} L61 ${77+grin}Z`,w,k,1.1);
    L(`M71 ${corner-1} q4 -2 6 2`,k,2.5);
}
},()=>{
P('M17 47L4 12L33 27L42 23L76 5L67 35L76 48L94 54Q97 70 69 76L42 90L46 80L19 82L25 72L6 70L17 60L6 59Z',G('#ff8a48','#a7373c'));
P('M13 24L30 34L20 44Z','#ffca98',k,2);P('M49 25L67 15L61 32Z','#77324a',null);
P('M15 65Q41 65 56 51L91 56Q97 68 65 75L47 83L52 74L28 77L36 69Z','#ffedc1',null);
glare(46,45);L('M65 39l7 6',k,3);nose(87,55,10);L('M50 61Q57 74 85 63',k,2.6);P('M59 67L66 68L62 74Z',w,k,1.5);
P('M22 33L32 14L35 21L52 8L51 21L62 18L49 33Z','#762944');O(17,42,5,6,null,g,3);
},()=>{
P('M10 44L12 16L31 25Q50 18 69 25L88 16L90 44L97 51L90 53L94 70L84 66L82 78Q79 91 65 91H35Q21 91 18 78L16 66L6 70L10 53L3 51Z',G('#679da1','#26475b'));
M(()=>{P('M17 24L25 29L17 34Z',p,null);glare(31,48)});
P('M17 69Q17 54 37 57Q50 50 63 57Q83 54 83 69Q81 86 65 86H35Q19 86 17 69Z','#f6ddba',k,2.6);nose(50,61,13);L('M28 75Q50 72 72 75',k,3);
M(()=>P('M28 74L32 64L38 74Z',w,k,1.8));P('M34 31L28 13L42 19L49 5L56 19L70 12L65 31Z','#ffad35');L('M41 26L38 22M49 24V16M58 25L61 21','#ffec83',2.5);
},()=>{
P('M23 55Q5 38 9 5Q31 13 40 30H60Q73 9 91 5Q95 38 77 55L91 64L75 65L80 74L62 78L50 94L38 78L20 74L25 65L9 64Z',G('#ac7abb','#4b3262'));
M(()=>{P('M15 14Q29 23 34 37L24 47Q15 38 15 14Z','#ff99ac',k,2);P('M27 50L45 56Q32 69 27 50Z','#8ffbe2',k,2);L('M22 46L44 55',k,3.4);D(37,56,2.5,k)});
P('M24 64L41 67L50 58L59 67L76 64L50 89Z','#ffe6e2',null);nose(50,67,6);L('M43 74Q50 79 58 73');
P('M25 47Q27 21 49 19L72 15L62 24L75 23Q70 40 45 49L49 37Z','#482450');L('M36 35Q41 28 54 26','#c08ddd',3);M(()=>{D(20,70,4,k);D(20,70,2.5,g)});
},()=>{
P('M13 44L6 11L31 29L45 24L60 25L81 14L94 33L84 46L97 60L87 59L92 76L80 73L83 84L65 82L51 94L34 82L16 85L19 74L6 78L12 59L3 62Z',G('#627089','#24283c'));
P('M13 21L26 31L16 38Z',p,null);P('M67 26L82 14L95 34L77 39Z','#939bb6');
P('M16 57L30 64L42 59L51 55L67 64L85 54L79 69L83 69L63 77L51 89L36 77L18 72L24 68Z','#e3eaff',null);
P('M21 44Q25 26 38 23L32 13L46 18L58 5L57 16L76 10L64 32L51 48L49 34Z','#f5f4e6');
glare(33,50);L('M48 54L85 30',k,5);O(67,49,13,12,'#252037',k,2.5);L('M60 44L65 41','#716480',2.5);nose(49,64,10);L('M32 68Q47 76 68 67',k,2.6);P('M36 70L44 72L40 78Z',w,k,1.5);
}];
// Leave room for the existing trimmed sprite frames in the web build.
module.exports = function drawActor(context, kind, index, laugh) {
    c = context;
    c.save();
    c.translate(1.5, 1.5);
    c.scale(0.97, 0.97);
    (kind === 'sheep' ? sheep : wolves)[index](laugh);
    c.restore();
};
