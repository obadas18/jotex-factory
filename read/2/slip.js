/* Reads a photographed factory slip on the phone itself: which paper it is and what is PRINTED on it. Handwriting is left to him.
   P={data,width,height} RGBA. ocr(gray,lang,psm,only)->Promise {text,words:[{t,x,y,X,Y}]}. X.last={factory letter:[its latest slip numbers]}, used only to doubt a number, never to make one up. X.yarns=[{id,no,fur}] his own yarn list.
   Names are never written here: a name in the text is known by its fingerprint. who = a letter, photo.js finds the factory for it.
   out: {kind:'yarn'|'raw'|'pay'|'dye'|null, who, src, no, noSure, d, dSure, kg, kgSure, n, nSure, parts, t, rot, at:[x,y] the place of the written weight, nb the number's box, 0..1} */
var SlipRead=(function(){
  /* one factory's table is printed in rose, another's in black: the share of rose in the middle of the page */
  function pink(P){var W=P.width,H=P.height,d=P.data,n=0,t=0,v=[];for(var y=Math.round(H*.25);y<H*.75;y+=3)for(var x=Math.round(W*.15);x<W*.8;x+=3){var i=(y*W+x)*4,l=d[i]+d[i+1]+d[i+2]+1;v.push(((d[i]+d[i+2])/2-d[i+1])/l*300)}var b=med(v,.3);v.forEach(function(z){t++;if(z-b>9)n++});P.pk=n/t;return n/t>.06}
  function norm(t){return t.replace(/[\u064B-\u0652\u0640\u200e\u200f]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[٠-٩]/g,function(c){return c.charCodeAt(0)-1632})}
  /* the fingerprints of every piece of the text, 3 to 9 letters long */
  function bag(t){t=norm(t).toLowerCase();var B=new Set();for(var i=0;i<t.length;i++){var h=2166136261;for(var j=i;j<i+9&&j<t.length;j++){h=Math.imul(h^t.charCodeAt(j),16777619)>>>0;if(j-i>1)B.add(h)}}return B}
  function has(B,l){return l.some(function(h){return B.has(h)})}
  function med(a,p){a=Array.prototype.slice.call(a).sort(function(x,y){return x-y});return a[Math.min(a.length-1,Math.floor(a.length*(p||.5)))]}
  /* turned by quarter turns and scaled so its longer side is S */
  function turn(P,rot,S){
    var s=Math.min(1.6,S/Math.max(P.width,P.height)),q=rot%180!==0,w=Math.round((q?P.height:P.width)*s),h=Math.round((q?P.width:P.height)*s),o=new Uint8ClampedArray(w*h*4),d=P.data,PW=P.width,PH=P.height,n=Math.max(1,Math.round(1/s));
    for(var y=0;y<h;y++)for(var x=0;x<w;x++){var u=(x+.5)/w,v=(y+.5)/h,a=rot===0?u:rot===90?v:rot===180?1-u:1-v,b=rot===0?v:rot===90?1-u:rot===180?1-v:u;
      var X=a*PW-.5,Y=b*PH-.5,x0=Math.max(0,Math.min(PW-2,Math.floor(X))),y0=Math.max(0,Math.min(PH-2,Math.floor(Y))),fx=Math.max(0,Math.min(1,X-x0)),fy=Math.max(0,Math.min(1,Y-y0)),i=(y0*PW+x0)*4,j=i+PW*4,k=(y*w+x)*4;
      for(var c=0;c<3;c++)o[k+c]=(d[i+c]*(1-fx)+d[i+4+c]*fx)*(1-fy)+(d[j+c]*(1-fx)+d[j+4+c]*fx)*fy;o[k+3]=255}
    return {data:o,width:w,height:h};
  }
  /* a box of the picture (0..1), z times larger */
  function cut(P,b,W){var x0=b[0]*P.width,y0=b[1]*P.height,w0=(b[2]-b[0])*P.width,h0=(b[3]-b[1])*P.height,z=W/w0,h=Math.max(8,Math.round(h0*z)),o=new Uint8ClampedArray(W*h*4),d=P.data,PW=P.width,PH=P.height;
    for(var y=0;y<h;y++)for(var x=0;x<W;x++){var X=x0+(x+.5)/z-.5,Y=y0+(y+.5)/z-.5,a=Math.max(0,Math.min(PW-2,Math.floor(X))),e=Math.max(0,Math.min(PH-2,Math.floor(Y))),fx=Math.max(0,Math.min(1,X-a)),fy=Math.max(0,Math.min(1,Y-e)),i=(e*PW+a)*4,j=i+PW*4,k=(y*W+x)*4;
      for(var c=0;c<3;c++)o[k+c]=(d[i+c]*(1-fx)+d[i+4+c]*fx)*(1-fy)+(d[j+c]*(1-fx)+d[j+4+c]*fx)*fy;o[k+3]=255}
    return {data:o,width:W,height:h}}
  /* grey over the brightness of the paper around it */
  function flat(P,B){var W=P.width,H=P.height,d=P.data,n=W*H,g=new Float32Array(n),i,x,y;for(i=0;i<n;i++)g[i]=.3*d[i*4]+.59*d[i*4+1]+.11*d[i*4+2];
    var bw=Math.ceil(W/B),bh=Math.ceil(H/B),m=new Float32Array(bw*bh);for(y=0;y<bh;y++)for(x=0;x<bw;x++){var v=[];for(var a=y*B;a<Math.min(H,y*B+B);a+=2)for(var b=x*B;b<Math.min(W,x*B+B);b+=2)v.push(g[a*W+b]);m[y*bw+x]=med(v,.8)||1}
    var o=new Uint8ClampedArray(n);for(y=0;y<H;y++)for(x=0;x<W;x++){var u=Math.max(0,Math.min(bw-1,(x+.5)/B-.5)),w=Math.max(0,Math.min(bh-1,(y+.5)/B-.5)),x0=u|0,y0=w|0,x1=Math.min(bw-1,x0+1),y1=Math.min(bh-1,y0+1),fx=u-x0,fy=w-y0,l=(m[y0*bw+x0]*(1-fx)+m[y0*bw+x1]*fx)*(1-fy)+(m[y1*bw+x0]*(1-fx)+m[y1*bw+x1]*fx)*fy;o[y*W+x]=(g[y*W+x]/l-.45)/.5*255}
    return {data:o,width:W,height:H}}
  var SAY={
    pay:[/العمليه بنجاح/,/بنجاح/,/ايصال/,/instapay/i,/EGP/,/نقديه/,/الخزينه/,/المبلغ/,/جنيه/,/تم تحويل/,/شيك/],
    yarn:[/وصل استلام/,/استلام/,/عدد العلب/,/العلب/,/اللوط/,/مرسل[هة]? ا/,/الوزن الاجمالي/,/اجمالي الوزن/,/النمره/,/رقم السياره/,/اسم السائق/],
    table:[/بضاعه امان/,/عدد الصنا/,/الصنف/,/الساده/,/كيلو ?\|? ?م/,/ا?كيلو.{0,12}كيلو/,/المعاينه/,/بالاستلام/],
    line:[/القاهره/,/المسلمه/,/تم صرف/,/بيانها/,/امان[هة] لد/,/لحين ردها/,/سداد قيمتها/,/جرام/,/لحساب/],
    job:[/الي المصب/,/الي الصي?ب/,3218141535,/الدبل/,/كارت/,/الصافي/,1845149460,/المخزن/,/مدير/,/شركه مساهمه/],
    inv:[/قماش خامي/,/صاحب القماش/,/كود القماش/,/فاتوره/,/كود العميل/,/نوع القماش/,/امر التش/,/المبي[نت]ه/],
    dye:[2625603655,4222796392,/اذن العميل/,/اصل الخام/,/رقم التوب/,/رقم الثوب/,/الطول/]};
  function score(T){var s={},B=bag(T);for(var k in SAY)s[k]=SAY[k].reduce(function(a,r){return a+((typeof r==='number'?B.has(r):r.test(T))?1:0)},0);return s}
  function best(s){var k=Object.keys(s).sort(function(a,b){return s[b]-s[a]});return s[k[0]]>=2&&s[k[0]]>s[k[1]]?k[0]:s[k[0]]>=3?k[0]:null}
  /* the red printed number: redder than the paper it stands on, a row of figures */
  function redBox(P,y1,y0,th){
    y0=y0||0;th=th||17;
    var C=3,W=(P.width/C)|0,H=(P.height*y1/C)|0,d=P.data,v=new Float32Array(W*H),x,y,i;
    for(y=0;y<H;y++)for(x=0;x<W;x++){var t=-99;for(var a=0;a<C;a++)for(var e=0;e<C;e++){i=((y*C+a)*P.width+x*C+e)*4;var l=d[i]+d[i+1]+d[i+2]+1,z=(d[i]-Math.max(d[i+1],d[i+2]))/l*300;if(z>t)t=z}v[y*W+x]=t}
    /* over the paper right around it */
    var B=16,bw=Math.ceil(W/B),bh=Math.ceil(H/B),m=[];for(y=0;y<bh;y++)for(x=0;x<bw;x++){var q=[];for(a=y*B;a<Math.min(H,y*B+B);a++)for(e=x*B;e<Math.min(W,x*B+B);e++)q.push(v[a*W+e]);m.push(med(q,.35))}
    var on=new Uint8Array(W*H),f=new Uint8Array(W*H);for(y=0;y<H;y++)for(x=0;x<W;x++)if(v[y*W+x]-m[((y/B)|0)*bw+((x/B)|0)]>th&&y*C>=y0*P.height)on[y*W+x]=1;
    for(y=0;y<H;y++)for(x=0;x<W;x++)if(on[y*W+x])for(a=-5;a<=5;a++)for(e=-1;e<=1;e++)if(x+a>=0&&x+a<W&&y+e>=0&&y+e<H)f[(y+e)*W+x+a]=1;
    var seen=new Uint8Array(W*H),L=[];for(var s=0;s<W*H;s++){if(!f[s]||seen[s])continue;var Q=[s],b={x:W,y:H,X:0,Y:0,n:0,r:0};seen[s]=1;while(Q.length){var c=Q.pop(),cx=c%W,cy=(c/W)|0;if(on[c]){b.n++;b.r+=v[c]}if(cx<b.x)b.x=cx;if(cx>b.X)b.X=cx;if(cy<b.y)b.y=cy;if(cy>b.Y)b.Y=cy;[1,-1,W,-W].forEach(function(o){var k=c+o;if(k<0||k>=W*H||(o===1&&cx===W-1)||(o===-1&&cx===0)||!f[k]||seen[k])return;seen[k]=1;Q.push(k)})}
      var w=b.X-b.x-9,h=b.Y-b.y-1;if(h>=W*.012&&h<W*.07&&w>h*1.5&&w<h*8.5&&b.n>w*h*.16&&b.n<w*h*.8&&b.x>4&&b.X<W-4)L.push({x:(b.x+4)*C,X:(b.X-3)*C,y:b.y*C,Y:(b.Y+1)*C,s:b.r/b.n*Math.sqrt(b.n)})}
    return L.sort(function(a,b){return b.s-a.s})[0]||null}
  function pad(P,b,k){var h=(b.Y-b.y),W=P.width,H=P.height;return [Math.max(0,(b.x-h*1.1)/W),Math.max(0,(b.y-h*k*.6)/H),Math.min(1,(b.X+h*1.3)/W),Math.min(1,(b.Y+h*k*.6)/H)]}
  /* red ink alone, dark on white */
  function redInk(P){var d=P.data,n=P.width*P.height,v=new Float32Array(n),o=new Uint8ClampedArray(n);for(var i=0;i<n;i++)v[i]=(d[i*4]-(d[i*4+1]+d[i*4+2])/2)/(d[i*4]+d[i*4+1]+d[i*4+2]+1)*300;var s=[];for(i=0;i<n;i+=7)s.push(v[i]);var lo=med(s,.4),hi=med(s,.985);for(i=0;i<n;i++)o[i]=255-Math.max(0,Math.min(1,(v[i]-lo)/(hi-lo||1)))*255;return {data:o,width:P.width,height:P.height}}
  function ink(P,B){var g=flat({data:P.data.map(function(v,i,d){var j=i-i%4;return i%4===3?255:d[j+1]}),width:P.width,height:P.height},B),s=[],n=g.data.length,i;for(i=0;i<n;i+=3)s.push(g.data[i]);var lo=med(s,.015),hi=med(s,.6);for(i=0;i<n;i++)g.data[i]=Math.max(0,Math.min(255,(g.data[i]-lo)/(hi-lo||1)*255));return g}
  var WHO=[['a',[2272821402,937099376,151439264,435328158]],['c',[1777547600,12729988,3964394782,1211148602,2123688225,1110754247]],['b',[1701082381,1035788881,1127417307,429743876]],['f',[1974502696,449060332]],['g',[1959494600,1156896722]],['e',[2990898459]],['d',[2505956595]]],SRC=[3221421705,1155275655,73985546,904207906,1952046766];
  function sumOf(L,eps){/* rows then their total: the longest list whose figures add up to the one after them */
    for(var e=L.length-1;e>=1;e--)for(var s=0;s<e;s++){var t=0;for(var i=s;i<e;i++)t+=L[i];if(L[e]>0&&Math.abs(t-L[e])<eps)return {t:L[e],p:L.slice(s,e)}}return null}
  function vote(L){var c={},b=null;L.forEach(function(x){if(x){c[x]=(c[x]||0)+1;if(!b||c[x]>c[b])b=x}});return {v:b,n:b?c[b]:0,all:L.filter(Boolean).length}}
  function near(no,l){return !!l&&l.some(function(x){return Math.abs(+x-+no)<=60})}
  function yarn(P,T,W0,ocr,o){
    /* the slip is one printed form: the columns stand at the same share of its width */
    var W=P.width,k=W/P.height,y=function(v){return Math.min(1,v*k)},words=W0,fr=null;
    var num=[],R=function(b,w,only,psm){return ocr(flat(cut(P,b,w),40),'eng',psm||'6',only)};
    return R([.205,y(.15),.345,y(.42)],420,'0123456789.,').then(function(r){
      var L=(r.text.match(/\d[\d,]*\.\d\b/g)||[]).map(function(t){return +t.replace(/,/g,'')});o.L=L;var s=sumOf(L,.051);if(s){o.kg=s.t;o.parts=s.p;o.kgSure=true}else if(L.length)o.kg=L[L.length-1];
      if(!s)return R([.2,y(.15),.35,y(.42)],640,'0123456789.,').then(function(r){var L=(r.text.match(/\d[\d,]*\.\d\b/g)||[]).map(function(t){return +t.replace(/,/g,'')}),s=sumOf(L,.051);o.L2=L;if(s){o.kg=s.t;o.parts=s.p;o.kgSure=true}})}).then(function(){
      return R([.455,y(.15),.535,y(.42)],300,'0123456789')}).then(function(r){
      var L=(r.text.match(/\d+/g)||[]).map(Number);o.N=L;
      if(o.parts){var at=0,p=[],ok=o.parts.every(function(g){for(;at<L.length;at++){var a=g/L[at];if(a>=24&&a<=40){p.push(L[at++]);return true}}return false}),t=p.reduce(function(a,b){return a+b},0);if(ok&&L.slice(at).indexOf(t)>=0){o.n=t;o.nSure=true}}
      if(!o.n)L.forEach(function(x){if(o.kg&&o.kg/x>=24&&o.kg/x<=40)o.n=x})
      /* a carton weighs 30 to 37 kilo: whatever falls outside is doubted */
      
      return Promise.all([]).then(function(){return R([.84,0,1,y(.075)],300,'0123456789','7')})}).then(function(r){num.push((r.text.match(/\d{4}/)||[])[0]);
      return R([.86,y(.005),.985,y(.065)],520,'0123456789','6')}).then(function(r){num.push((r.text.match(/\d{4}/)||[])[0]);var m=norm(T).match(/(?:^|\s)(\d{4})(?=\s)/);if(m)num.push(m[1]);
      var v=vote(num);o.no=v.v;o.noSure=v.n>=2;
      return R([.06,y(.06),.32,y(.13)],600,'0123456789/','6')}).then(function(r){
      var D=[],re=/([0-3]\d)\/([01]\d)\/(20\d\d)/;[r.text,norm(T)].forEach(function(t){var m=t.match(re);if(m&&+m[2]<=12&&+m[1]<=31)D.push(m[3]+'-'+m[2]+'-'+m[1])});var v=vote(D);o.d=v.v;o.dSure=v.n>1;
      return R([.86,y(.17),1,y(.32)],420,'0123456789/')}).then(function(r){
      var t=r.text+' '+norm(T),Y=o.yarns||[];Y.some(function(y){var p=String(y.no||'').split('/');if(p.length!==2||!+p[0]||!+p[1])return;var q='\\b'+p[0]+' ?\\/? ?'+p[1]+'\\b'+(p[1].length>2?'|\\b'+p[1]+'\\b':'');if(new RegExp(q).test(t)){o.t=y.id;return true}});
      if(!o.t&&/شعير/.test(t))Y.some(function(y){if(y.fur){o.t=y.id;return true}});delete o.yarns;
      return ocr(flat(cut(P,[.7,y(.062),1,y(.13)],900),40),'ara','6')}).then(function(r){
      var t=norm(r.text)+' '+(norm(T).match(/مرسل.{0,40}/)||[''])[0];var B=bag(t);WHO.some(function(w){if(has(B,w[1])){o.who=w[0];return true}});o.to=t;
      if(o.who)return;return ocr(flat(cut(P,[.7,y(.062),1,y(.13)],900),40),'eng','6').then(function(r){if(has(bag(r.text),WHO[1][1]))o.who='c'})})}
  /* a computer-made table, not a photo of paper: straight dark lines across. The dyehouse sends its split this way, one colour a row.
     out: {kind:'split', perms:[{no,raw,rows:[{mat,col,code,kg,two,job,q:[doubted keys]}]}], view:[x0,x1]} or null, and then the picture is read as a slip */
  function grid(P,lim){
    lim=lim||150;var W=P.width,H=P.height,d=P.data,g=new Uint8Array(W*H),x,y,i;for(i=0;i<W*H;i++)g[i]=d[i*4]<lim&&d[i*4+1]<lim&&d[i*4+2]<lim?1:0;
    function lines(n,m,at,need,gap){var L=[];for(var a=0;a<n;a++){var r=0,b=0,miss=0;for(var e=0;e<m;e++){if(at(a,e)){r+=1+miss;miss=0;if(r>b)b=r}else if(r&&++miss>gap){r=0;miss=0}}if(b>=need(b)){var l=L[L.length-1];if(l&&a-l.b<=2)l.b=a;else L.push({a:a,b:a})}}return L}
    var R=lines(H,W,function(a,e){return g[a*W+e]},function(){return W*.55},2);if(R.length<4)return null;
    /* the header is the first band with many columns */
    var B=[];for(i=0;i+1<R.length;i++){var y0=R[i].b+1,y1=R[i+1].a;if(y1-y0<H*.025||y1-y0<9)continue;
      var C=lines(W,y1-y0,function(a,e){return g[(y0+e)*W+a]},function(){return (y1-y0)*.93},1);B.push({y0:y0,y1:y1,C:C})}
    var n=0;B.forEach(function(b){n=Math.max(n,b.C.length)});if(n<9)return null;var F=B.filter(function(b){return b.C.length>=n-3});if(F.length<2)return null;
    var hd=F.filter(function(b){return b.C.length===n})[0].C,cols=[];for(i=0;i+1<hd.length;i++)if(hd[i+1].a-hd[i].b>W*.015)cols.push([hd[i].b+1,hd[i+1].a]);
    return {bands:F.map(function(b){return [b.y0,b.y1]}),cols:cols}}
  /* a colour's word against the words he uses. Dots are what small print loses first, so letters that differ by dots alone count as near */
  function bare(t){return t.replace(/[بتثن]/g,'ب').replace(/ي(?=.)/g,'ب').replace(/[جحخ]/g,'ح').replace(/[دذ]/g,'د').replace(/[رز]/g,'ر').replace(/[سش]/g,'س').replace(/[صض]/g,'ص').replace(/[طظ]/g,'ط').replace(/[عغ]/g,'ع').replace(/[فق]/g,'ف').replace(/ /g,'')}
  function dist(a,b){var p=[],i,j;for(j=0;j<=b.length;j++)p[j]=j;for(i=1;i<=a.length;i++){var l=p[0];p[0]=i;for(j=1;j<=b.length;j++){var t=p[j];p[j]=Math.min(p[j]+1,p[j-1]+1,l+(a[i-1]===b[j-1]?0:1));l=t}}return p[b.length]}
  function word(R,V){var S={};V.forEach(function(v){var n=norm(v),k=n.replace(/ /g,''),s=0;R.forEach(function(r){var q=r.replace(/ /g,'');if(!q)return;var d=dist(bare(q),bare(k))+dist(q,k)*.34;s+=Math.max(0,1-d/Math.max(2,k.length*.6))});S[v]=s});
    var L=V.slice().sort(function(a,b){return S[b]-S[a]});if(!L.length||S[L[0]]<.45)return null;return {v:L[0],sure:R.some(function(r){return norm(L[0])===r})&&(L.length<2||S[L[0]]-S[L[1]]>.4)}}
  function split(P,ocr,V){
    /* a small or squeezed picture: its thin lines come back when it is drawn larger */
    var G=null,Z=P.width<1499?cut(P,[0,0,1,1],1719):null;[[P,150],[Z,150],[P,185],[Z,185]].some(function(t){if(!t[0])return false;var g=grid(t[0],t[1]);if(g&&g.cols.length>=8){G=g;P=t[0];return true}});var W=P.width,H=P.height;if(!G)return Promise.resolve(null);
    function cell(b,c,lang,psm,only,z){var p=1;return ocr(flatCell(cut(P,[(c[0]+p)/W,(b[0]+p)/H,(c[1]-p)/W,(b[1]-p)/H],Math.round((c[1]-c[0])*(z||Math.max(1,54/(b[1]-b[0])))))),lang,psm,only).then(function(r){return norm(r.text).replace(/\s+/g,' ').trim()})}
    /* ink over paper whatever its colour, with a white margin around */
    function flatCell(c){var n=c.width*c.height,m=18,w=c.width+2*m,h=c.height+2*m,o=new Uint8ClampedArray(w*h).fill(255);for(var i=0;i<n;i++){var k=i*4,v=Math.min(c.data[k],c.data[k+1],c.data[k+2]);o[((i/c.width|0)+m)*w+i%c.width+m]=Math.max(0,Math.min(255,(v-60)*1.5))}return {data:o,width:w,height:h}}
    /* one word cut to its ink and brought to one height */
    function inked(b,c,psm,hh,only){var x,y,x0=1e9,x1=0,y0=1e9,y1=0,d=P.data;for(y=b[0]+2;y<b[1]-2;y++)for(x=c[0]+2;x<c[1]-2;x++){var k=(y*W+x)*4;if(Math.min(d[k],d[k+1],d[k+2])<120){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}if(x1<=x0||y1-y0<4)return Promise.resolve('');
      return ocr(flatCell(cut(P,[(x0-1)/W,(y0-1)/H,(x1+2)/W,(y1+2)/H],Math.max(12,Math.round((x1-x0+3)*hh/(y1-y0+3))))),only?'eng':'ara',psm,only).then(function(r){return norm(r.text).replace(/\s+/g,' ').trim()})}
    var W1=[],ZW=W;
    var KEY=[['date',/تاريخ/],['cust',/^.?.?لعميل|^العمي/],['mat',/خام[هة]|الخا/],['col',/لون/],['code',/كارت|تله/],['kg',/كمي/],['note',/ملاح|حظات/],['no',/ذن|دن /],['w',/عرض/],['gsm',/^.?لوزن$/],['raw',/وزن ?ال?خ|وزن .*خام/],['job',/بارك|ركود/],['way',/مراح/]],ORD=['date','cust','mat','col','code','kg','note','no','w','gsm','raw','job','way'];
    var at={},hits=0,job=Promise.resolve(),h=G.bands[0],R=G.cols.slice().reverse();
    R.forEach(function(c,i){job=job.then(function(){return cell(h,c,'ara','6')}).then(function(t){c.t=t})});
    return job.then(function(){
      R.forEach(function(c){var k=c.t,f=/وزن/.test(k)&&/خام/.test(k)?'raw':/ذن|دن /.test(k)&&!/وزن/.test(k)?'no':(KEY.filter(function(x){return x[0]!=='no'&&x[0]!=='raw'&&x[1].test(k)})[0]||[])[0];if(f&&!at[f]){at[f]=c;hits++}});
      if(hits<5||!(at.kg||at.col))return null;
      /* a heading that didn't read is known by its place, when the table is the usual one */
      if(R.length===13&&ORD.every(function(k,i){return !at[k]||at[k]===R[i]}))ORD.forEach(function(k,i){if(!at[k]&&!R.some(function(c,j){return c===R[i]&&Object.keys(at).some(function(q){return at[q]===c})}))at[k]=R[i]});
      if(!at.kg||!at.col||!at.no)return null;
      var z=turn(P,0,Math.max(1600,W)),rows=[],j=ocr(flat(z,24),'ara','11').then(function(r){W1=r.words||[];ZW=z.width});
      G.bands.slice(1).forEach(function(b){
        var r={q:[]};function num(k,re){if(!at[k])return Promise.resolve();var L=[],put=function(t){t=t.replace(/[ .]+$/,'').replace(/ /g,'');if(t)L.push(re.test(t)?t:'x')};
          return inked(b,at[k],'7',34,'0123456789.').then(put).then(function(){return L.length?cell(b,at[k],'eng','7','0123456789.').then(put).then(function(){return inked(b,at[k],'8',48,'0123456789.')}).then(put):0}).then(function(){if(!L.length)return;var v=vote(L.filter(function(t){return t!=='x'}));if(v.v)r[k]=v.v;if(!(v.n>=2))r.q.push(k)})}
        j=j.then(function(){return num('kg',/^\d{1,5}(\.\d+)?$/)}).then(function(){return num('no',/^\d{1,6}$/)}).then(function(){return num('raw',/^\d{2,5}(\.\d+)?$/)}).then(function(){return num('code',/^\d{1,6}$/)}).then(function(){return num('job',/^\d{5,9}$/)})
         .then(function(){var T=[],h=b[1]-b[0];W1.forEach(function(w){var x=(w.x+w.X)/2/ZW*W,y=(w.y+w.Y)/2/ZW*W;if(x>at.col[0]&&x<at.col[1]&&y>b[0]&&y<b[1])T.push(w.t)});T=T.length?[T.reverse().join(' ')]:[];T=T.map(function(t){return norm(t).replace(/[^\u0621-\u064A ]/g,'').trim()});
          return [['8',46],['7',34],['8',70],['6',46]].reduce(function(a,z){return a.then(function(){return inked(b,at.col,z[0],z[1])}).then(function(t){T.push(t.replace(/[^\u0621-\u064A ]/g,'').trim())})},Promise.resolve()).then(function(){r.T=T;var w=word(T,V||[]);if(w){r.col=w.v;if(!w.sure)r.q.push('col')}else{r.col=T.filter(Boolean)[0]||'';r.q.push('col')}})}).then(function(){return at.mat?cell(b,at.mat,'ara','7'):''}).then(function(t){r.mat=t.replace(/[^\u0621-\u064A ]/g,'').trim();return at.note?cell(b,at.note,'ara','6','',Math.max(1.3,150/(b[1]-b[0]))):''})
         .then(function(t){r.note=t;return at.way?cell(b,at.way,'ara','6','',Math.max(1.3,150/(b[1]-b[0]))):''}).then(function(t){var s=r.note+' '+t,a=/وجهين|جهين|وشين/.test(s),o=/وجه واحد|واحد/.test(s);r.two=a&&!o?2:o&&!a?1:0;delete r.note;if(r.kg||r.col)rows.push(r)})});
      return j.then(function(){
        /* the permit and its raw weight stand on every row: one that didn't read takes its neighbours' */
        var no=vote(rows.map(function(r){return r.no})),raw=vote(rows.map(function(r){return r.raw}));rows.forEach(function(r){if(!r.no&&no.v){r.no=no.v;r.q.push('no')}});
        rows.forEach(function(r){if(no.v&&r.no!==no.v&&r.raw===raw.v&&dist(r.no,no.v)<=1){r.no=no.v;r.q.push('no')}});
        /* the order numbers run on from row to row: one far from the others is doubted */
        var J=rows.map(function(r){return +r.job}).filter(Boolean);if(J.length>2){var mj=med(J);rows.forEach(function(r){if(r.job&&Math.abs(+r.job-mj)>30&&r.q.indexOf('job')<0)r.q.push('job')})}
        var L=[];rows.forEach(function(r){var p=L.filter(function(x){return x.no===r.no})[0];if(!p)L.push(p={no:r.no||'',raw:0,rows:[]});if(!p.raw&&r.raw)p.raw=+r.raw;p.rows.push({mat:r.mat,col:r.col,code:r.code||'',kg:r.kg||'',two:r.two,job:r.job||'',q:r.q,T:r.T})});
        /* a permit whose rows are far from its raw weight lost rows or digits: better nothing than half a table */
        if(L.some(function(p){var s=0;p.rows.forEach(function(r){s+=+r.kg||0});return p.raw&&Math.abs(s-p.raw)>p.raw*.2}))return {kind:'tab',rot:0};
        if(!L.length)return null;return {kind:'split',rot:0,perms:L,view:[Math.min(at.no[0],at.kg[0])/W,Math.max(at.col[1],at.code?at.code[1]:0)/W],top:(h[0]-4)/H}})})}
  function read(P,X){return split(P,X.ocr,X.colors).then(function(o){return o||paper(P,X).then(function(o){return o.tab>=2?{kind:'tab',rot:0}:o})})}
  /* words of the split table's own headings: two of them and it is that table, even where its lines didn't read */
  var TAB=[/تشكيلات/,/كارت[لن]/,/باركود/,/مراح/,/مراجعه ?التشكيل/,/خدمه ?عملاء/,/تاريخ ?التشكيل/];
  function paper(P,X){
    var ocr=X.ocr,last=X.last||{},o={kind:null,yarns:X.yarns},Q,T,words;
    function look(rot,S){var q=turn(P,rot,S||1400);return ocr(flat(q,24),'ara','11').then(function(r){var t=norm(r.text);if(rot===0)o.tab=TAB.filter(function(x){return x.test(t)}).length;return {q:q,t:t,w:r.words,rot:rot,s:score(t)}})}
    function pick(l){var b=null;l.forEach(function(x){var k=best(x.s);if(k&&(!b||x.s[k]>b.s[b.k])){x.k=k;b=x}});return b}
    var seen=[];
    return look(0).then(function(a){seen.push(a);var b=pick(seen);if(b&&b.s[b.k]>=2)return b;
      return look(270).then(function(a){seen.push(a);var b=pick(seen);if(b&&b.s[b.k]>=3)return b;return look(90).then(function(a){seen.push(a);return pick(seen)})})
    }).then(function(b){
      o.dbg=seen.map(function(s){return s.rot+JSON.stringify(s.s)}).join(' ');if(!b)return o;
      Q=b.q;T=b.t;words=b.w;o.rot=b.rot;var k=b.k;
      if(k==='pay'){o.kind='pay';return o}if(k==='dye'){o.kind='dye';return o}
      if(k==='yarn'){o.kind='yarn';if(has(bag(T),SRC)){o.src='y';o.at=[.18,.3,.42,.45];return o}o.src='x';return yarn(Q.width<1300?turn(P,b.rot,2400):Q,T,words,ocr,o).then(function(){return o})}
      o.kind='raw';
      /* where the weight is written: under the word كيلو that stands furthest down (a table), or the highest one (a slip of one line) */
      var K=(words||[]).filter(function(w){return /ك[يب]لو/.test(norm(w.t))}).sort(function(a,b){return a.y-b.y}),kw=k==='table'?K[K.length-1]:K[0];if(kw)o.at=[(kw.x+kw.X)/2/Q.width,(kw.y+kw.Y)/2/Q.height];o.form=k;
      if(k==='job')o.who='d';if(k==='inv')o.who='c';
      var tw=(words||[]).filter(function(w){return /^(اذن|تسليم|بضاعه?|امانه?|فاتوره|خامي)$/.test(norm(w.t).replace(/[^\u0621-\u064A]/g,''))&&w.y<Q.height*.55}).sort(function(a,b){return (b.Y-b.y)-(a.Y-a.y)})[0],R=null,num=[],ty=0;
      if(tw){var h=tw.Y-tw.y,yc=(tw.y+tw.Y)/2;ty=yc/Q.height;var tx=0;words.forEach(function(w){if(Math.abs((w.y+w.Y)/2-yc)<h*.9&&/اذن|تسلي|بضاع|امان/.test(norm(w.t))&&w.X>tx)tx=w.X});[17,11,7].some(function(t){R=redBox(Q,Math.min(1,(yc+h*2.6)/Q.height),Math.max(0,(yc-h*2.6)/Q.height),t);return R})}
      if(!R)R=redBox(Q,.5);if(R)o.red=[R.x/Q.width,R.y/Q.height,R.X/Q.width,R.Y/Q.height].map(function(x){return +x.toFixed(3)});
      var job=Promise.resolve();
      if(R)o.nb=pad(Q,R,.45);
      if(R&&k!=='job'){var c=cut(Q,pad(Q,R,.45),Math.round(Math.max(200,((R.X-R.x)/(R.Y-R.y)+2)*60))),lang=k==='job'?'ara':'eng',only=k==='job'?'٠١٢٣٤٥٦٧٨٩':'0123456789';
        [redInk(c),ink(c,Math.max(24,Math.round(c.height*.9)))].forEach(function(g){['7','6'].forEach(function(p){job=job.then(function(){return ocr(g,lang,p,only)}).then(function(r){num.push((norm(r.text).replace(/\s/g,'').match(/\d{3,6}/)||[])[0])})})})}
      return job.then(function(){
        var pr=(T.match(/(?:^|\s)(0\d{4}|0{2}1\d{3})(?=\s)/)||[])[1];
        if(k==='table'){if(!pink(Q)){o.who='f';num=[];if(pr)num.push(pr);
            }else o.who='g';
          /* both print the number to the right of the title */
          if(tw&&vote(num).n<2){var c=cut(Q,[Math.min(.9,(tx+h*.1)/Q.width),Math.max(0,(yc-h*(o.who==='g'?2.6:1.5))/Q.height),Math.min(1,(tx+Q.width*(o.who==='g'?.26:.42))/Q.width),Math.min(1,(yc+h*(o.who==='g'?1.1:1.7))/Q.height)],760),f=o.who==='g'?/\d{4}/:/0\d{4}/,G=ink(c,60);
            return ocr(G,'eng','6','0123456789').then(function(r){num.push((r.text.match(f)||[])[0]);return ocr(G,'eng','11')}).then(function(r){num.push((r.text.replace(/[oO]/g,'0').match(f)||[])[0]);return ocr(flat(c,40),'eng','11','0123456789')}).then(function(r){num.push((r.text.match(f)||[])[0])})}
          }
        if(k==='line'){if(pr)num.push(pr);var v=vote(num).v||'';o.who=!R&&!pr?'b':/^0*1[3-9]\d\d$|^0*[2-9]\d{3}$/.test(v)?'a':/^0*[1-9]\d\d$/.test(v)?'e':null}
      }).then(function(){var v=vote(num.map(function(x){return x&&x.replace(/^0+/,'')}));o.nums=num;o.no=v.v;o.noSure=v.n>=2&&v.n*2>v.all&&(!last[o.who]||near(v.v,last[o.who]));if(v.v&&last[o.who]&&!near(v.v,last[o.who])){o.guess=v.v;o.no=null}return o})
    })}
  return {read:read,norm:norm,T:{pink:pink,turn:turn,cut:cut,flat:flat,redBox:redBox,redInk:redInk,pad:pad,grid:grid,split:split}};
})();
if(typeof module!=='undefined')module.exports=SlipRead;
