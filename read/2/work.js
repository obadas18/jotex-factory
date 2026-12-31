/* reads a slip's picture away from the page, so typing goes on meanwhile. In: {data,width,height,last,yarns}. Out: {out} or {error}. The Arabic reader starts at once, the figures reader when it is first needed */
importScripts("../1/tesseract.min.js","slip.js");
function pgm(g){var h="P5 "+g.width+" "+g.height+" 255\n",o=new Uint8Array(h.length+g.data.length);for(var i=0;i<h.length;i++)o[i]=h.charCodeAt(i);o.set(g.data,h.length);return o}
onmessage=function(e){
  var P=e.data,at=self.location.href.replace(/2\/[^\/]*$/,"1/"),W={};
  function get(l){return W[l]||(W[l]=Tesseract.createWorker(l,1,{workerPath:at+"worker.min.js",corePath:at+"core.js",langPath:at.slice(0,-1),workerBlobURL:false,cacheMethod:"none",gzip:true,errorHandler:function(){}}))}
  function end(m){Object.keys(W).forEach(function(l){W[l].then(function(w){w.terminate()},function(){})});postMessage(m)}
  SlipRead.read(P,{last:P.last,yarns:P.yarns,colors:P.colors,ocr:function(g,lang,psm,only){return get(lang).then(function(w){
    return w.setParameters({tessedit_pageseg_mode:psm,tessedit_char_whitelist:only||""}).then(function(){return w.recognize(pgm(g),{},{text:true,blocks:true})}).then(function(r){
      var o=[];(r.data.blocks||[]).forEach(function(b){b.paragraphs.forEach(function(p){p.lines.forEach(function(l){l.words.forEach(function(z){o.push({t:z.text,x:z.bbox.x0,y:z.bbox.y0,X:z.bbox.x1,Y:z.bbox.y1})})})})});return {text:r.data.text,words:o}})})}
  }).then(function(o){var r={};["kind","who","src","no","noSure","d","dSure","kg","kgSure","n","nSure","t","rot","at","nb","perms","view","top"].forEach(function(k){if(o[k]!==undefined&&o[k]!==null)r[k]=o[k]});end({out:r})}).catch(function(x){end({error:String(x&&x.message||x)})});
};
