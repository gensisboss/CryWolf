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
 P('M9 55Q0 43 9 31Q10 39 19 39C17 18 41 10 55 18Q41 21 40 30C57 25 67 40 77 18Q87 24 83 40Q92 42 94 35C103 60 82 82 57 87Q31 95 16 75L6 74L13 65Z',G('#89fff5','#2264c9'),ink,3.5);
 O(52,57,34,22,'#0956a5',null);O(50,59,22,15,'#182049',null);
 const curl='M17 45C2 83 95 84 82 48C74 24 21 29 25 55C28 72 70 69 68 53Q66 44 50 48';
 L(curl,'#13375c',10);L(curl,'#3ee8ee',6);L('M16 48Q16 66 43 69M32 40Q51 26 72 39M64 49Q75 60 53 64',w,3.5);
 P('M39 46Q49 41 60 45Q59 56 47 64Q48 54 39 46Z',w,ink,2.6);
 P('M55 46L58 46Q56 54 50 59Z','#a6e6ff',null);
 for(let [x,y,r] of [[17,19,5],[65,12,4],[89,70,4],[29,84,3]]){O(x,y,r,r,'#50dcea',ink,2);O(x-1,y-1,1.5,1.5,w,null)}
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
