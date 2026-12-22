// ===================== this app teaches French; look: an Impressionist painting (Tableau) =====================
const FRUI={"Close":"Fermer","in French":"en français","Settings":"Réglages","Missed":"Ratés","Checking":"Vérification","right":"sans faute"," · best yet":" · record","Pass":"Passer","Start":"Départ","Tap":"Touchez","full screen":"plein écran",
 "Not seen yet":"Pas encore vu","Answer in French":"Réponse en français","Progress":"Progrès","Hands-free, by voice":"Mains libres, à la voix","Known":"Acquis","Learning":"En cours","New":"À voir","Grammar":"Grammaire","This week":"Cette semaine",
 "Go on":"On reprend","Say it aloud":"Dites-le tout haut","Say it":"À vous","Paused":"Pause","End":"Fin","Five new words":"Cinq mots nouveaux","Listen":"Écoutez"};
const CFG={code:"fr",name:"French",full:"French",own:"Français",dir:"ltr",key:"vitrail-v1",gist:"vitrail",say:"Tableau",speech:"fr-FR",az:"fr-FR-DeniseNeural",seed:false,words:8,
 num:x=>x,
 ui:en=>FRUI[en]||en.replace(/^(\d+) right in a row$/,"$1 fois juste de suite").replace(/^(\d+) wrong in a row$/,"$1 fois faux de suite"),
 norm:s=>PACKS.fr.norm(s),fold:x=>x.normalize("NFD").replace(/[\u0300-\u036f]/g,""),
 // 1 right; .5 accents missing, one slip, or the wrong gender on the article (the right form is then shown); 0 wrong
 correct(w,v){const t=(v||"").trim().toLowerCase().replace(/[’`´]/g,"'"),x=norm(t);if(!x)return 0;const acc=[...(CFG.same.get(qOf(w))||w.fa)],F=CFG.fold;let best=0;
  const tags=t=>/^f/.test(t)?/^(la|une)$/:/^mf/.test(t)?/^(la|une|le|un)$/:/^m/.test(t)?/^(le|un)$/:null;
  const m=t.match(/^(?:(le|la|les|un|une|des) |(l'))(.+)$/),forms=[[x,1]];
  if(m&&/^(m|f)/.test(w.tag||"")){const pl=/pl$/.test(w.tag),okA=m[2]||(pl?/^(les|des)$/.test(m[1]):tags(w.tag).test(m[1]));forms.push([norm(m[3]),okA?1:.5]);}
  if(/^(m|f)/.test(w.tag||"")&&m&&forms.length>1)forms.shift(); // with an article, the article counts
  for(const[y,q]of forms)for(const f of acc){const n=norm(f);if(!n)continue;if(n===y)best=Math.max(best,q);else if(F(n)===F(y)||(y.length>=5&&Math.abs(n.length-y.length)<=1&&lev(F(n),F(y))<=1))best=Math.max(best,.5);}
  return best;},
 same:new Map(),
 // after the pack is built: show each noun with its article, each adjective with its feminine
 after(){const isV=/^[aeiouyàâäéèêëîïôöùûüœæh]/i;for(const w of W){w.tag=PK.tagOf(BYID[w.id])||"";const f=w.fa[0],t=w.tag;
   w.tr=/^mpl|^fpl/.test(t)?"les "+f+" ("+t[0]+".)":t==="mf"?"un / une "+f:t==="m"?"un "+f:t==="f"?"une "+f:t[0]==="a"&&PK.aF(f,t)!==f?"f. "+PK.aF(f,t):"";
   const q=qOf(w),s=CFG.same.get(q)||new Set();w.fa.forEach(x=>s.add(x));CFG.same.set(q,s);}},
 // phone AZERTY; the small letter comes by holding the key or with shift
 keys:[["a","z","e","r","t","y","u","i","o","p"],["q","s","d","f","g","h","j","k","l","m"],["SH","w","x","c","v","b","n","'","BK"],["é","è","à","SP","PS","GO"]],
 kl:{BK:"Effacer",SP:"Espace",GO:"OK",PS:"Passer",SH:"Accents"},hold:{a:"â",e:"ê",u:"ù",i:"î",o:"ô",c:"ç",s:"œ",y:"û","é":"ï","'":"-"},
 cmd:{again:"répète",stop:"stop",next:"suivant"},digits:["zéro","un","deux","trois","quatre","cinq","six","sept","huit","neuf","dix","onze","douze"],
 sk:{art:"Articles et genre",adj:"Accord de l'adjectif",plural:"Pluriel",poss:"Possessifs",demo:"Ce, cette, ces",etre:"Être et avoir",pres:"Présent",neg:"Négation",ques:"Questions",prep:"Prépositions",num:"Nombres",pc:"Passé composé",pce:"Passé composé avec être",fproche:"Futur proche",imp:"Impératif",comp:"Comparaison",part:"Partitif",impf:"Imparfait",fut:"Futur simple",refl:"Verbes pronominaux",pron:"Pronoms objets",rel:"Pronoms relatifs",cond:"Conditionnel",subj:"Subjonctif",pqp:"Plus-que-parfait",passive:"Passif"},
 ex:{art:[["the house","la maison"],["a book","un livre"],["the water","l'eau"]],adj:[["a red car","une voiture rouge"],["a small house","une petite maison"],["an old man","un vieil homme"]],plural:[["the books","les livres"],["the horses","les chevaux"],["the cakes","les gâteaux"]],
  poss:[["my mother","ma mère"],["my friend (f.)","mon amie"],["their house","leur maison"]],demo:[["this book","ce livre"],["this man","cet homme"],["this city","cette ville"]],etre:[["I am tired","Je suis fatigué"],["We have a dog","Nous avons un chien"],["They are ready","Ils sont prêts"]],
  pres:[["I speak","Je parle"],["We eat","Nous mangeons"],["They come","Ils viennent"]],neg:[["I don't eat","Je ne mange pas"],["He isn't sad","Il n'est pas triste"]],ques:[["Where is the station?","Où est la gare ?"],["How much is it?","C'est combien ?"]],
  prep:[["I go to school","Je vais à l'école"],["to the market","au marché"],["under the table","sous la table"]],num:[["two children","deux enfants"],["eighty words","quatre-vingts mots"]],pc:[["I ate","J'ai mangé"],["We saw the film","Nous avons vu le film"]],pce:[["She went","Elle est allée"],["We left","Nous sommes partis"]],
  fproche:[["I'm going to sleep","Je vais dormir"],["They are going to come","Ils vont venir"]],imp:[["Eat!","Mange !"],["Let's go!","Allons !"],["Don't speak!","Ne parlez pas !"]],comp:[["bigger","plus grand"],["the best film","le meilleur film"]],part:[["some bread","du pain"],["some water","de l'eau"],["I don't drink any milk","Je ne bois pas de lait"]],
  impf:[["I was eating","Je mangeais"],["We used to live here","Nous vivions ici"]],fut:[["I will come","Je viendrai"],["You will see","Tu verras"]],refl:[["I get up","Je me lève"],["She got up","Elle s'est levée"]],pron:[["I see it","Je le vois"],["I ate it","Je l'ai mangé"]],rel:[["the man who sings","l'homme qui chante"],["the book that I read","le livre que je lis"]],
  cond:[["I would like","Je voudrais"],["We would go","Nous irions"]],subj:[["I want you to come","Je veux que tu viennes"],["We must leave","Il faut que nous partions"]],pqp:[["I had eaten","J'avais mangé"],["She had left","Elle était partie"]],passive:[["The door is opened","La porte est ouverte"],["The letter was written","La lettre a été écrite"]]}};
// 20-second lessons: English, with |French| in between
CFG.les={
art:"Every French noun is masculine or feminine. The book: |le livre| The house: |la maison| Before a vowel, both become l. The water: |l'eau| A book: |un livre| A house: |une maison|",
adj:"Adjectives agree with the noun, and most come after it. A green car: |une voiture verte| A green coat: |un manteau vert| Short ones such as petit come first: |une petite maison|",
plural:"The plural s is silent; the article tells you. The book: |le livre| The books: |les livres| Words in al change. The horse: |le cheval| The horses: |les chevaux|",
poss:"My follows the noun. My father: |mon père| My mother: |ma mère| My parents: |mes parents| Before a vowel, always mon: |mon amie|",
demo:"This or that. This book: |ce livre| This city: |cette ville| Before a vowel: |cet homme| These books: |ces livres|",
etre:"To be and to have. I am tired: |je suis fatigué| You are ready: |tu es prêt| I have a dog: |j'ai un chien| We have a house: |nous avons une maison|",
pres:"Most verbs end in er. I speak: |je parle| We speak: |nous parlons| You speak: |vous parlez| They speak sounds just like I speak: |ils parlent|",
neg:"Put ne and pas around the verb. I eat: |je mange| I don't eat: |je ne mange pas| In speech, ne often disappears: |je mange pas|",
ques:"Question words. Where: |où| Who: |qui| Why: |pourquoi| How: |comment| Where is the station? |Où est la gare ?|",
prep:"À plus le becomes au. To the market: |au marché| To school: |à l'école| On the table: |sur la table| Under the bed: |sous le lit|",
num:"After two and up, the noun is plural. Two children: |deux enfants| Eighty is four twenties: |quatre-vingts| Ninety: |quatre-vingt-dix|",
pc:"The everyday past: have, plus the participle. I ate: |j'ai mangé| You saw: |tu as vu| We finished: |nous avons fini|",
pce:"Verbs of movement use to be, and the participle agrees. He went: |il est allé| She went: |elle est allée| We left: |nous sommes partis|",
fproche:"Going to: aller plus the verb. I'm going to eat: |je vais manger| We're going to leave: |nous allons partir|",
imp:"Commands drop the pronoun. Look: |regarde| Let's go: |allons| Come, polite: |venez| Don't speak: |ne parle pas|",
comp:"More is plus, less is moins. Bigger: |plus grand| Less expensive: |moins cher| Better: |meilleur| The best: |le meilleur|",
part:"Some. Some bread: |du pain| Some meat: |de la viande| Some water: |de l'eau| After not, only de. No bread: |pas de pain|",
impf:"Was doing, or used to do. I was speaking: |je parlais| We were eating: |nous mangions| It was cold: |il faisait froid|",
fut:"The future adds endings to the whole verb. I will speak: |je parlerai| We will finish: |nous finirons| I will go: |j'irai|",
refl:"The small pronoun goes before the verb. I get up: |je me lève| You get up: |tu te lèves| She got up: |elle s'est levée|",
pron:"It and them go before the verb. I see him: |je le vois| I see her: |je la vois| I ate it: |je l'ai mangé|",
rel:"Qui is the subject, que the object. The man who sings: |l'homme qui chante| The book that I read: |le livre que je lis|",
cond:"Would: the future stem with the past endings. I would like: |je voudrais| We would go: |nous irions| It would be good: |ce serait bien|",
subj:"After want and must comes the subjunctive. I want you to come: |je veux que tu viennes| We must leave: |il faut que nous partions|",
pqp:"Had done. I had eaten: |j'avais mangé| She had left: |elle était partie| We had seen: |nous avions vu|",
passive:"To be plus the participle. The door is opened: |la porte est ouverte| The letter was written: |la lettre a été écrite|"};
