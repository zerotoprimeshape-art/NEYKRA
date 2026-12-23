/* Lot 12 : import structuré, sans estimation de poids ni de macros. */
(function(root){
  'use strict';
  var hosts=['marmiton.org','www.marmiton.org','750g.com','www.750g.com','cuisineaz.com','www.cuisineaz.com','cuisineactuelle.fr','www.cuisineactuelle.fr','ricardocuisine.com','www.ricardocuisine.com','allrecipes.com','www.allrecipes.com','bbcgoodfood.com','www.bbcgoodfood.com','ptitchef.com','www.ptitchef.com','jow.fr','www.jow.fr'];
  function url(s){
    var m=String(s||'').trim().match(/^https:\/\/([a-z0-9.-]+)(\/[^\s\\#?]*)(?:\?[^\s\\#]*)?(?:#[^\s\\]*)?$/i);
    if(!m||hosts.indexOf(m[1].toLowerCase())<0||m[0].length>1500||/[<>"'\u0000-\u0020]/.test(m[0])||m[2]==='/')return null;
    return 'https://'+m[1].toLowerCase()+m[2];
  }
  function clean(s){
    return String(s==null?'':s).replace(/<[^>]*>/g,' ').replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos|nbsp|eacute|egrave|agrave|ccedil);/gi,function(_,v){
      var a={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',eacute:'é',egrave:'è',agrave:'à',ccedil:'ç'};
      if(v[0]==='#'){var n=v[1].toLowerCase()==='x'?parseInt(v.slice(2),16):+v.slice(1);return n>0&&n<=0x10ffff?String.fromCodePoint(n):' ';}
      return a[v.toLowerCase()]||' ';
    }).replace(/\s+/g,' ').trim();
  }
  function portions(v){
    if(Array.isArray(v)){var results=v.map(portions).filter(Boolean);return results.length&&results.every(function(n){return n===results[0];})?results[0]:null;}
    var m=clean(v).match(/^(\d{1,2})(?:\s*(?:personnes?|portions?|servings?|parts?))?$/i);
    return m&&+m[1]>=1&&+m[1]<=12?+m[1]:null;
  }
  function minutes(s){var m=String(s||'').match(/^PT(?:(\d+)H)?(?:(\d+)M)?$/i);if(!m||(!m[1]&&!m[2]))return '';var n=+(m[1]||0)*60+ +(m[2]||0);return n<=600?n:'';}
  function steps(v,out,depth){
    if(depth>10||out.length>100)return;
    if(Array.isArray(v))v.forEach(function(x){steps(x,out,depth+1);});
    else if(typeof v==='string'){var s=clean(v);if(s)out.push(s);}
    else if(v&&typeof v==='object'){if(v.itemListElement)steps(v.itemListElement,out,depth+1);else if(v.text)steps(v.text,out,depth+1);}
  }
  function image(v){
    var x=Array.isArray(v)?v[0]:v;
    if(x&&typeof x==='object')x=x.url;
    x=String(x||'');
    return x.length<1500&&/^https:\/\/[^\s"'<>\\]+$/i.test(x)?x:'';
  }
  function extract(html){
    if(typeof html!=='string'||html.length>2000000)throw Error('IMPORT_FORMAT');
    var re=/<script\b[^>]*\btype\s*=\s*(?:"application\/ld\+json"|'application\/ld\+json'|application\/ld\+json)[^>]*>([\s\S]*?)<\/script\s*>/gi,m,n=0,found=null;
    function inspect(v,d){
      if(found||d>10||!v||typeof v!=='object')return;
      if(Array.isArray(v)){v.slice(0,100).forEach(function(x){inspect(x,d+1);});return;}
      var types=Array.isArray(v['@type'])?v['@type']:[v['@type']];
      if(types.some(function(t){return /(?:^|\/)Recipe$/.test(String(t));})&&typeof v.name==='string'&&Array.isArray(v.recipeIngredient)){
        var ing=v.recipeIngredient.map(clean).filter(Boolean),et=[];steps(v.recipeInstructions,et,0);
        if(ing.length&&et.length&&clean(v.name)){
          if(ing.length>40||et.length>100||ing.some(function(x){return x.length>500;})||et.join(' ').length>15000)throw Error('IMPORT_LIMITE');
          found={titre:clean(v.name),ingredients:ing,po:portions(v.recipeYield),yieldText:clean(Array.isArray(v.recipeYield)?v.recipeYield.join(' / '):v.recipeYield),tp:minutes(v.prepTime),tc:minutes(v.cookTime),prep:et.map(function(x,i){return (i+1)+'. '+x;}).join('\n')};
          var img=image(v.image);if(img)found.image=img;
        }
      }
      if(v['@graph'])inspect(v['@graph'],d+1);
      if(v.mainEntity)inspect(v.mainEntity,d+1);
    }
    while(!found&&(m=re.exec(html))&&n++<100){var obj;try{obj=JSON.parse(m[1]);}catch(e){continue;}inspect(obj,0);}
    if(!found)throw Error('IMPORT_FORMAT');return found;
  }
  function ingredient(raw){
    var s=String(raw||'').trim().replace(/([½¼¾⅓⅔⅛]) /g,'$1 ').replace(/([0-9])([½¼¾⅓⅔⅛])/g,'$1 $2').replace(/[½¼¾⅓⅔⅛]/g,function(c){return { '½':'1/2','¼':'1/4','¾':'3/4','⅓':'1/3','⅔':'2/3','⅛':'1/8'}[c];});
    var m=s.match(/^(\d+(?:[.,]\d+)?(?:\s+\d+\/\d+|\/\d+)?)\s*(kg|g|mg|ml|cl|dl|l)\s+(?:d['’]\s*|de\s+|du\s+|des\s+)?(.+)$/i);
    if(!m)return {raw:raw,nom:s.replace(/^\d+(?:[.,]\d+|\/\d+)?\s*/,'').trim(),total:null,unit:null};
    var parts=m[1].split(/\s+/),value=0;
    for(var i=0;i<parts.length;i++){var p=parts[i].split('/');value+=p.length===2?+p[0]/+p[1]:+p[0].replace(',','.');}
    var unit=m[2].toLowerCase(),factor={kg:1000,g:1,mg:0.001,ml:1,cl:10,dl:100,l:1000}[unit],total=value*factor;
    return {raw:raw,nom:m[3].trim(),total:isFinite(total)&&total>0&&total<=60000?total:null,unit:/^(kg|g|mg)$/.test(unit)?'g':'ml'};
  }
  function normalize(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase().replace(/\s+/g,' ');}
  function match(n,results){var a=(Array.isArray(results)?results:[]).filter(function(x){return typeof x==='string'&&!/1\s*=\s*1/.test(x)&&normalize(x)===normalize(n);});return a.length===1?a[0]:null;}
  /* Poids moyens usuels quand la recette compte en pièces ou en cuillères : c'est une estimation, affichée comme telle. */
  var POIDS=[
    [/\b((cuilleres?|c\.?) ?(a )?(soupe|s\b)|cas\b).*huile/,10],[/\b((cuilleres?|c\.?) ?(a )?(soupe|s\b)|cas\b)/,15],
    [/\b((cuilleres?|c\.?) ?(a )?(cafe|c\b)|cac\b)/,5],[/pincees?/,0.5],[/gousses? d['’]?\s*ail/,5],
    [/(feuilles? de )?laurier/,0.2],[/(baies?|grains?) de genievre/,0.1],[/sachets? de levure/,11],[/sachets? de sucre vanille/,7.5],
    [/(^\S+ )(gros )?oeufs?\b/,55],[/(^\S+ )(gros |petits? )?oignons?\b/,110],[/(^\S+ )echalotes?\b/,25],[/(^\S+ )carottes?\b/,100],
    [/(^\S+ )pommes? de terre/,150],[/(^\S+ )tomates?\b/,120],[/(^\S+ )courgettes?\b/,250],[/(^\S+ )bananes?\b/,120],
    [/(^\S+ )saucisses? (de strasbourg|knacks?)|(^\S+ )knacks?\b/,45],[/tranches? de jambon/,40],[/(clous? de )?girofle/,0.1]
  ];
  function estimation(raw){
    var s=normalize(raw).replace(/œ/g,'oe').replace(/½/g,'1/2').replace(/¼/g,'1/4').replace(/¾/g,'3/4');
    var m=s.match(/^(\d+)\/(\d+)|^(\d+(?:[.,]\d+)?)/);
    if(!m)return null;
    var n=m[3]?+m[3].replace(',','.'):+m[1]/+m[2];
    for(var i=0;i<POIDS.length;i++)if(POIDS[i][0].test(s)){var t=n*POIDS[i][1];return t>0&&t<=60000?t:null;}
    return null;
  }
  function quantity(row,po){
    if(!Number.isInteger(po)||po<1||po>12)return '';
    var total=row.total!=null&&(row.unit==='g'||row.unit==='ml')?row.total:estimation(row.raw);
    return total!=null&&total/po<=5000?Math.round(total/po*1000)/1000:'';
  }
  /* Proposition pour les mots courants d'une recette : les quantités d'une recette se pèsent crues.
     Le nom doit correspondre en entier ; la proposition reste affichée pour être vérifiée. */
  var COURANTS=[
    [/^(lard fume|lardons? fumes?|poitrine fumee)$/,'Lardon fumé, cru'],[/^lardons?( nature)?$/,'Lardon nature, cru'],[/^palettes?( de porc)?$/,'Porc, palette crue'],
    [/^saindoux$/,'Saindoux'],[/^ail$/,'Ail, cru'],[/^(gros |petit )?oignons?( jaunes?)?( pique.*)?$/,'Oignon, cru'],[/^oignons? rouges?$/,'Oignon rouge, cru'],[/^echalotes?$/,'Échalote, crue'],
    [/^laurier$/,'Laurier, feuille'],[/^(clous? de )?girofle$/,'Clou de girofle'],[/^thym$/,'Thym, frais'],[/^persil( frais| plat)?$/,'Persil, frais'],
    [/^(vin blanc( sec| d'alsace)?|riesling|sylvaner)$/,'Vin blanc sec'],
    [/^pommes? de terre( a chair ferme| moyennes?)?$/,'Pomme de terre, sans peau, crue'],[/^saucisses? (de strasbourg|knacks?)$|^knacks?$/,'Saucisse de Strasbourg ou knack, à cuire'],
    [/^(gros |petits? )?oeufs?( entiers?)?$/,'Oeuf, cru'],[/^sucre( en poudre| semoule| blanc)?$/,'Sucre blanc'],[/^sucre (roux|de canne|cassonade)$|^cassonade$/,'Sucre roux'],
    [/^beurre( doux| mou| fondu)?$/,'Beurre à 80% MG minimum, doux'],[/^farine( de ble)?$/,'Farine de blé tendre ou froment T55 (pour pains)'],[/^lait( demi[- ]ecreme)?$/,'Lait demi-écrémé, UHT'],
    [/^huile d'olive( vierge( extra)?)?$/,"Huile d'olive vierge extra"],[/^huile de tournesol$/,'Huile de tournesol'],[/^miel( liquide)?$/,'Miel'],[/^moutarde( forte| de dijon)?$/,'Moutarde'],
    [/^creme (fraiche( epaisse)?|epaisse)$/,'Crème 30% MG, épaisse, rayon frais'],[/^creme (liquide|fluide)( entiere)?$/,'Crème 30% MG, fluide, UHT'],
    [/^parmesan( rape)?$/,'Parmesan'],[/^(emmental|emmenthal)$/,'Emmental ou emmenthal'],[/^(emmental|emmenthal|fromage) rape$/,'Emmental ou emmenthal, râpé'],[/^gruyere( rape)?$/,'Gruyère, sans précision (origine France ou Suisse)'],[/^mozzarella$/,'Mozzarella au lait de vache'],
    [/^riz( blanc| long)?$/,'Riz blanc, cru'],[/^riz (basmati|thai)$/,'Riz thaï ou basmati, cru'],[/^riz complet$/,'Riz complet, cru'],[/^(pates|spaghettis?|tagliatelles|penne|macaronis?|coquillettes|fusilli)$/,'Pâtes sèches standard, crues'],
    [/^(blancs?|filets?) de poulet$|^poulet \(blancs?\)$|^escalopes? de poulet$/,'Poulet, filet sans peau cru'],[/^(steaks? haches?|boeuf hache)( 5 ?%( mg)?)?$/,'Boeuf, steak haché 5% MG, cru'],
    [/^carottes?$/,'Carotte, crue'],[/^tomates?$/,'Tomate, crue'],[/^courgettes?$/,'Courgette, pulpe et peau, crue'],[/^aubergines?$/,'Aubergine, crue'],[/^poireaux?$/,'Poireau, cru'],
    [/^poivrons? rouges?$/,'Poivron rouge, cru'],[/^poivrons? verts?$/,'Poivron vert, cru'],[/^champignons?( de paris)?$/,'Champignon de Paris ou champignon de couche, cru'],[/^bananes?( mures?)?$/,'Banane, pulpe, crue'],
    [/^flocons? d'avoine$/,"Flocons d'avoine"],[/^levure chimique$/,'Levure chimique ou poudre à lever'],[/^poivre( noir)?( moulu)?$/,'Poivre noir, poudre']
  ];
  function nomSimple(raw){
    var n=normalize(ingredient(raw).nom||raw).replace(/[’]/g,"'").replace(/œ/g,'oe').replace(/\([^)]*\)/g,' ').replace(/,.*$/,'').replace(/\s+/g,' ').trim();
    n=n.replace(/^(?:[\d/.,½¼¾]+\s*)?/,'');
    n=n.replace(/^(?:(?:c\.?|cuilleres?) (?:a )?(?:soupe|cafe|s\.?|c\.?)|cas|cac|gousses?|feuilles?|grains?|baies?|tranches?|branches?|brins?|pincees?|sachets?|bottes?|verres?|filet) (?:de |d')/,'');
    return n.replace(/^(?:de |du |des |d')/,'').trim();
  }
  function proposition(raw){
    var n=nomSimple(raw);
    for(var i=0;i<COURANTS.length;i++)if(COURANTS[i][0].test(n))return {q:COURANTS[i][1],exact:COURANTS[i][1],nom:n};
    var q=n.replace(/([a-z]{3,})[sx]\b/g,'$1');
    return {q:q,exact:null,nom:n};
  }
  function choisir(p,results){
    var a=(Array.isArray(results)?results:[]).filter(function(x){return typeof x==='string'&&!/1\s*=\s*1/.test(x);});
    function net(x){return normalize(x).replace(/œ/g,'oe').replace(/[’]/g,"'");}
    if(p.exact)return a.filter(function(x){return net(x)===net(p.exact);})[0]||null;
    var egal=a.filter(function(x){return net(x)===net(p.nom)||net(x)===net(p.q);});
    if(egal.length===1)return egal[0];
    var crus=a.filter(function(x){var t=net(x).split(',');return (t[0]===net(p.nom)||t[0]===net(p.q))&&t.length===2&&/^ crue?s?$/.test(t[1]);});
    return crus.length===1?crus[0]:null;
  }
  var api={estimation:estimation,proposition:proposition,choisir:choisir,url:url,extract:extract,ingredient:ingredient,match:match,quantity:quantity,portions:portions};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.NK_RECETTE_IMPORT=api;
})(typeof globalThis!=='undefined'?globalThis:this);

// Appelé après la vérification du jeton client, sans écriture sur les classeurs.
/* Photo publiée par la page de la recette, pour l'usage personnel du client. */
function recettePhotoSite_(u){
  try{
    var r=UrlFetchApp.fetch(u,{followRedirects:true,muteHttpExceptions:true,validateHttpsCertificates:true});
    var h=r.getHeaders(),type=String(h['Content-Type']||h['content-type']||'').split(';')[0].trim().toLowerCase();
    if(r.getResponseCode()!==200||!/^image\/(jpeg|png|webp)$/.test(type))return '';
    var octets=r.getContent();
    return octets.length&&octets.length<=2500000?'data:'+type+';base64,'+Utilities.base64Encode(octets):'';
  }catch(e){return '';}
}
function recetteImporter_(client,req){
  if(!client||!client.id||client.coach||req.ref!==undefined||req.id!==undefined)return {ok:false,err:'ACCES'};
  var url=NK_RECETTE_IMPORT.url(req.url);
  if(!url)return {ok:false,err:'IMPORT_URL'};
  var cache=CacheService.getScriptCache(), key='NK_RI12_'+hash_(String(client.id)), lock=LockService.getScriptLock();
  if(!lock.tryLock(2000))return {ok:false,err:'OCCUPE'};
  try{
    var count=Number(cache.get(key)||0);
    if(count>=4)return {ok:false,err:'IMPORT_ATTENTE'};
    cache.put(key,String(count+1),60);
  }finally{lock.releaseLock();}
  try{
    for(var i=0;i<4;i++){
      var r=UrlFetchApp.fetch(url,{method:'get',followRedirects:false,muteHttpExceptions:true,validateHttpsCertificates:true,headers:{Accept:'text/html,application/xhtml+xml'}});
      var status=r.getResponseCode(),h=r.getHeaders();
      if([301,302,303,307,308].indexOf(status)>=0){
        var next=String(h.Location||h.location||'');
        if(/^\/(?!\/)/.test(next))next=url.match(/^https:\/\/[^/]+/)[0]+next;
        url=NK_RECETTE_IMPORT.url(next);
        if(!url)return {ok:false,err:'IMPORT_URL'};
        continue;
      }
      if(status!==200||!/^\s*(?:text\/html|application\/xhtml\+xml)\b/i.test(String(h['Content-Type']||h['content-type']||'')))return {ok:false,err:'IMPORT_SITE'};
      if(r.getContent().length>2000000)return {ok:false,err:'IMPORT_LIMITE'};
      var data=NK_RECETTE_IMPORT.extract(r.getContentText());
      if(data.image){data.photo=recettePhotoSite_(data.image);delete data.image;}
      return {ok:true,recette:data,source:url};
    }
    return {ok:false,err:'IMPORT_SITE'};
  }catch(e){return {ok:false,err:['IMPORT_FORMAT','IMPORT_LIMITE'].indexOf(e.message)>=0?e.message:'IMPORT_SITE'};}
}
