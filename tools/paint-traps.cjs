const {Path2D}=require('@napi-rs/canvas');
let c; const ink='#342036',w='#fffef2';
function paint(p,f,s=ink,t=3){if(f){c.fillStyle=f;c.fill(p)}if(s){c.lineWidth=t;c.strokeStyle=s;c.stroke(p)}}
function P(d,...a){paint(new Path2D(d),...a)}
function L(d,s,t){P(d,null,s,t)}
function O(x,y,a,b,...v){let p=new Path2D();p.ellipse(x,y,a,b,0,0,7);paint(p,...v)}
function at(x,y,a,r,f){c.save();c.translate(x,y);c.scale(a,a);c.rotate(r);f();c.restore()}
function G(a,b){let g=c.createLinearGradient(0,16,0,88);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function bloom(){
 for(let i of [-1,1])at(50,84,.94,i*1.22,()=>{P('M0 0Q-23 -8 0 -49Q20 -20 0 0','#53bc49');L('M0 -7V-34','#d4f25e',3)});
 for(let j=0;j<8;j++)at(50,48,1,j*Math.PI/4,()=>{P('M-13 -20Q-24 -46 -4 -40L0 -36L6 -41Q24 -41 13 -20L0 -12Z',j%2?'#ff5379':'#ff8ca7',ink,2.7);O(-6,-32,3.5,2,'#ffded8',null)});
 O(50,49,32,26,'#bc1e52');O(50,49,27,21,'#42162d',ink,2);O(50,61,15,6,'#f55b78',null);
 P('M26 40L37 32L37 49Z M43 30H57L50 45Z M62 32L74 40L64 48Z M31 62L39 52L44 69Z M55 69L61 52L69 63Z',w,ink,2);
}
function whirl(){
 const ink='#172443',white='#f4ffff';
 function p(d,f,s,t=2){let a=new Path2D(d);if(f){c.fillStyle=f;c.fill(a)}if(s){c.lineWidth=t;c.strokeStyle=s;c.stroke(a)}}
 function l(d,s,t){p(d,null,s,t)}
 function o(x,y,r,f,s){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=f;c.fill();if(s){c.strokeStyle=s;c.lineWidth=1.9;c.stroke()}}
 function g(y,z,...colors){const a=c.createLinearGradient(0,y,0,z);colors.forEach((v,i)=>a.addColorStop(i/(colors.length-1),v));return a}
 p('M10 61 Q1 48 10 33 Q11 42 17 42 C11 21 37 9 55 18 Q40 19 37 28 C54 21 73 34 79 12 Q89 20 83 36 Q91 36 94 28 C100 49 88 53 91 64 Q94 70 96 68 Q85 85 64 85 Q44 96 25 82 Q13 81 6 71 Q14 72 15 67Z',g(13,91,'#b4fff9','#30d9ed','#1767d9','#193d95'),ink,3.5);
 p('M11 58 C8 29 61 17 80 39 Q87 46 93 36 Q93 53 78 58 C70 86 16 82 11 58Z','#1179bf');
 p('M18 56 C19 30 72 24 81 47 C92 76 28 90 18 56Z',g(34,76,'#083060','#101335','#33347a'),ink,2.8);
 l('M28 54 C31 38 69 37 71 51 C74 68 38 69 38 55 Q39 47 55 50 Q61 52 54 55','#244781',2.4);
 // Recess the fangs beneath both lips of the current.
 for(const [x,y,r,h] of [[24,39,-.62,19],[39,30,-.22,20],[56,29,.12,18],[73,34,.52,20],[79,65,3.87,16],[62,76,3.4,18],[43,78,2.97,19],[26,71,2.53,17]]){
  c.save();c.translate(x,y);c.rotate(r);c.scale(1,h/18);
  p('M-7 0 Q-6 11 1 18 Q3 8 7 0Z',g(2,16,'#529bc5','#d5f6ff','#fffdf2'),ink,1.75);
  p('M-5 3 Q-4 10 0 15 L-1 6Z','#86cced');c.restore();
 }
 p('M13 54 C13 17 81 18 85 45 C76 38 69 39 62 37 C43 32 23 42 17 59Z',g(24,49,'#82fff8','#16bfdc','#1262ad'),ink,2.4);
 p('M11 49 C14 74 71 74 82 51 Q87 45 85 38 Q99 64 68 78 C45 88 10 77 11 49Z',g(48,83,'#8cfff7','#1cd8e5','#157ec6'),ink,2.5);
 p('M13 56 C20 78 68 77 84 53 C81 78 22 87 13 56','#98fffa');
 l('M20 40 Q33 23 58 29 M65 30 L71 32 M22 67 Q31 73 46 73 M55 72 L62 70 M83 60 Q79 67 72 70',white,2.9);
 l('M25 24 Q30 20 35 20 M71 26 Q77 24 79 20 M10 42 L11 46','#fff',2.3);
 for(const [x,y,r] of [[13,21,4],[62,12,3],[89,80,3.6],[34,88,2.5]]){o(x,y,r,'#43e3f1',ink);o(x-.8,y-1,r*.36,white)}
}
function leaf(x,y,z,r,f){at(x,y,z,r,()=>{P('M0 12L-16 6L-12 2L-19 -7L-8 -5L-7 -10L-3 -8L0 -19L6 -7L12 -10L11 -4L20 -6L14 3L17 7Z',f,'#65273a',2.6);L('M0 15V-8M0 6L-10 0M0 6L10 0','#883326',1.8)})}
function autumn(){
 O(50,59,45,29,'#934331',ink,4);O(50,54,43,26,'#ffa12f',ink,2.5);O(50,56,35,20,G('#34152a','#672234'),ink,3);
 P('M19 49L30 41L32 54Z M72 40L82 47L70 53Z M32 70L38 57L46 73Z M49 74L59 54L65 69Z','#ffebac',ink,2);
 leaf(24,34,.91,-.67,'#fd5929');leaf(46,28,1.07,.05,'#ffbd31');leaf(73,33,.92,.69,'#e44825');leaf(84,67,.68,1.5,'#ffb733');leaf(64,80,.8,2.1,'#ff682a');leaf(32,80,.77,-2.36,'#ffda58');leaf(15,63,.63,-1.6,'#f95527');
}
function ice(){
 P('M5 54L19 34L29 37L35 19L56 27L75 15L79 36L93 43L87 57L96 70L79 79L62 77L51 92L34 80L15 83L17 67Z',G('#f6ffff','#56baff'),'#203051',3.5);
 P('M15 54L32 42L44 44L54 34L69 41L82 49L77 62L62 68L51 78L37 69L22 68Z',G('#0b142e','#204980'),'#143156',3);
 P('M22 49L36 40L34 61Z M44 43L57 33L52 57Z M63 39L78 45L66 55Z M30 69L38 57L44 73Z M54 75L62 55L67 68Z',w,'#295688',2);
 L('M7 54L20 37L28 40M38 24L55 31M74 21L75 33M20 78L33 76M81 72L89 69',w,3);
 L('M32 43L27 34L29 28M77 60L87 56M52 79L51 89M19 64L11 62','#21385d',2.7);
 P('M12 24L18 11L25 22L20 29Z M82 26L89 16L94 26L87 31Z','#a2ebff','#263c5d',2.5);
}
module.exports = (context,index) => {
    c = context;
    // Keep the outer petals and leaves inside the existing trimmed sprite frames.
    at(3, 3, 0.94, 0, [bloom, whirl, autumn, ice][index]);
};
