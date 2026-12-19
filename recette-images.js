/* Lot 13 — regroupement de captures, corrections explicites, aucune quantité estimée. */
(function(root){
  'use strict';
  function str(v,n){return typeof v==='string'?v.replace(/\s+/g,' ').trim().slice(0,n):'';}
  function norm(v){return str(v,500).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/^[\d]+[.)-]\s*/,'').replace(/[’']/g,"'").replace(/[.!?;:]+$/,'').trim();}
  function bounded(v,n){if(!Array.isArray(v))return [];if(v.length>n||v.some(function(x){return typeof x!=='string'||x.length>500;}))throw Error('IMAGE_LIMITE');return v.map(function(x){return str(x,500);}).filter(Boolean);}
  function sanitize(pages,count){
    if(!Array.isArray(pages)||!pages.length||pages.length>count||pages.length>4)throw Error('IMAGE_FORMAT');
    var seen={};
    return pages.map(function(p){
      if(!p||!Number.isInteger(p.page)||p.page<1||p.page>count||seen[p.page])throw Error('IMAGE_FORMAT');
      seen[p.page]=true;
      return {page:p.page,titre:str(p.titre,250),portions:str(p.portions,100),ingredients:bounded(p.ingredients,40),etapes:bounded(p.etapes,40),tp:Number.isInteger(p.tp)&&p.tp>=0&&p.tp<=600?p.tp:'',tc:Number.isInteger(p.tc)&&p.tc>=0&&p.tc<=600?p.tc:''};
    }).sort(function(a,b){return a.page-b.page;});
  }
  function merge(pages,engine){
    var titles=[],portions=[],rows=[],steps=[],stepSeen=new Set(),dups=0,stepsDups=0,tp=[],tc=[];
    pages.forEach(function(p){
      if(p.titre&&!titles.some(function(t){return norm(t)===norm(p.titre);}))titles.push(p.titre);
      if(p.portions)portions.push(p.portions);
      if(p.tp!=='')tp.push(p.tp);if(p.tc!=='')tc.push(p.tc);
      p.ingredients.forEach(function(raw){
        var r=engine.ingredient(raw),first=rows.find(function(x){return norm(x.raw)===norm(raw);});
        r.page=p.page;r.duplicate=!!first;r.selected=!first;r.conflict=false;
        if(first){dups++;r.duplicateOf=first.page;}
        rows.push(r);
      });
      p.etapes.forEach(function(s){var n=norm(s);if(!n)return;if(stepSeen.has(n)){stepsDups++;return;}stepSeen.add(n);steps.push(s.replace(/^\d+[.)-]\s*/,''));});
    });
    rows.forEach(function(r,i){
      if(!r.nom||r.duplicate)return;
      rows.forEach(function(s,j){if(j!==i&&!s.duplicate&&norm(s.nom)===norm(r.nom)&&norm(s.raw)!==norm(r.raw)){r.conflict=true;r.selected=false;}});
    });
    var pos=portions.map(engine.portions),po=pos.length&&pos.every(function(v){return v&&v===pos[0];})?pos[0]:null;
    function single(a){return a.length&&a.every(function(x){return x===a[0];})?a[0]:'';}
    return {titre:titles[0]||'',titles:titles,po:po,yieldText:portions.join(' / '),tp:single(tp),tc:single(tc),rows:rows,prep:steps.map(function(s,i){return (i+1)+'. '+s;}).join('\n'),dups:dups,stepsDups:stepsDups,conflicts:rows.filter(function(r){return r.conflict;}).length};
  }
  function compress(file){
    return new Promise(function(resolve,reject){
      if(!file||!/^image\//.test(file.type)||file.size<=0||file.size>15000000){reject(Error('IMAGE'));return;}
      var url=URL.createObjectURL(file),im=new Image();
      im.onerror=function(){URL.revokeObjectURL(url);reject(Error('IMAGE'));};
      im.onload=function(){
        try{
          if(!im.naturalWidth||!im.naturalHeight||im.naturalWidth*im.naturalHeight>50000000)throw Error('IMAGE');
          var k=Math.min(1,1800/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');
          c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));
          var ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(im,0,0,c.width,c.height);
          var b=c.toDataURL('image/jpeg',.84).split(',')[1];
          if(b.length>1400000)b=c.toDataURL('image/jpeg',.65).split(',')[1];
          if(b.length>1400000||b.length<200)throw Error('IMAGE');
          resolve(b);
        }catch(e){reject(Error('IMAGE'));}finally{URL.revokeObjectURL(url);}
      };im.src=url;
    });
  }
  var api={sanitize:sanitize,merge:merge,compress:compress};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.NK_RECETTE_IMAGES=api;
})(typeof globalThis!=='undefined'?globalThis:this);
