/* Ajouter dans le switch de doPost après authentification du client :
   case 'training_v4': rep = nkTrainingJournal_(client,req.journal); break;
   Stockage isolé par classeur. Aucune clé d'accès n'est copiée. */
function nkTrainingJournal_(client,j) {
  var identifiant=client&&client.id
  function fail(code){return {ok:false,err:code}}
  if(!identifiant||!j||!Number.isFinite(j.debut)||j.debut>Date.now()+86400000||j.debut<Date.UTC(2026,0,1)||!j.week||!Array.isArray(j.plan)||!Array.isArray(j.seances)||!Array.isArray(j.actions))return fail('FORMAT')
  if(JSON.stringify(j).length>1200000||j.seances.length>1000||j.actions.length>5000||j.plan.length>1400)return fail('TAILLE')
  var tech=null
  var demande=j.actions.find(function(x){return x.type==='tech'&&/^[\w-]{10,80}$/.test(x.id)})
  if(demande){
    try{
      var folder=mediaDossier_(client,false)
      if(folder){
        var file=driveApi_('get','files/'+demande.id,null,'fields=parents,trashed,description')
        if(!file.trashed&&(file.parents||[]).indexOf(folder)>=0&&/^technique validée[.!]?$/im.test(String(descSepare_(file.description).rem||'').trim())){
          tech={type:'tech',uid:'coach-tech',date:Date.now(),confirmee:true,valideeParCoach:true}
        }
      }
    }catch(ignore){}
  }
  var lock=LockService.getScriptLock()
  if(!lock.tryLock(7000))return fail('ATTENTE')
  try{
    var book=SpreadsheetApp.openById(identifiant),name='_NEYKRA_TRAINING_V4',sheet=book.getSheetByName(name)
    if(!sheet){sheet=book.insertSheet(name);sheet.getRange(1,1).setValue('NK4');sheet.hideSheet()}
    if(sheet.getRange(1,1).getValue()!=='NK4')return fail('CONFLIT')
    var col=Number(sheet.getRange(1,2).getValue())||2
    if(col!==2&&col!==3)return fail('CONFLIT')
    var prev=sheet.getRange(2,col,32,1).getValues().map(function(x){return String(x[0]).slice(1)}).join('')
    var old=prev?JSON.parse(Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode(prev),'application/x-gzip')).getDataAsString()):null
    function union(a,b,key){
      var m=new Map()
      a.concat(b).forEach(function(e){if(!e||typeof e[key]!=='string'||e[key].length>1000||!Number.isFinite(e.date))throw Error('FORMAT');if(!m.has(e[key]))m.set(e[key],e)})
      return Array.from(m.values())
    }
    var out={debut:old?Math.min(j.debut,old.debut):j.debut,week:Object.assign({},j.week,old?old.week:{}),
      plan:union(old?old.plan:[],j.plan,'id'),seances:union(old?old.seances:[],j.seances,'id'),
      actions:union(old?old.actions:[],j.actions.filter(function(x){return x.type!=='tech'}).concat(tech?[tech]:[]),'uid')}
    var encoded=Utilities.base64Encode(Utilities.gzip(Utilities.newBlob(JSON.stringify(out),'application/json')).getBytes())
    if(encoded.length>1280000)return fail('TAILLE')
    if(encoded!==prev){
      var next=5-col,rows=[]
      for(var i=0;i<32;i++)rows.push([i*40000<encoded.length?'#'+encoded.slice(i*40000,(i+1)*40000):''])
      sheet.getRange(2,next,32,1).setValues(rows)
      SpreadsheetApp.flush()
      sheet.getRange(1,2).setValue(next)
      SpreadsheetApp.flush()
    }
    return {ok:true,journal:out}
  }finally{lock.releaseLock()}
}
