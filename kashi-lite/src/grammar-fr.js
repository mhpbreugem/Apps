// More grammar topics, as sentence patterns; the notation is explained in grammar-fa.js.
CFG.grammar=String.raw`
@ilya|A1|There is, there are|Il y a|Il y a stays the same for one or many. The negative is il n'y a pas de.
There is #=Il y a #
Is there #?=[Est-ce qu'il y a|Y a-t-il|Il y a] #
Here there is #=Ici, il y a #
There is no bread=Il n'y a pas de pain
There is no problem=Il n'y a pas de problème
#a problem=un problème; a dog=un chien; a café=un café; a garden=un jardin; a station=une gare; a letter=une lettre
@cest|A1|It is, this is|C'est|c'est + noun with article, or + adjective in the masculine.
This is #=[C'est|Voici] #
It isn't #=Ce n'est pas #
Is it #?=[Est-ce que c'est|C'est|Est-ce] #
#my brother=mon frère; my house=ma maison; a good idea=une bonne idée; my car=ma voiture; a friend=[un ami|une amie]
@estce|A1|Est-ce que questions|Est-ce que|Put est-ce que before a normal sentence, or just raise your voice.
Do you #?=[Est-ce que tu|Tu] #
Do you (pl.) work?=[Est-ce que vous travaillez|Vous travaillez|Travaillez-vous]
Does he work?=[Est-ce qu'il travaille|Il travaille|Travaille-t-il]
#speak French=parles français; work=travailles; have a car=as une voiture; like tea=aimes le thé; live here=[habites|vis] ici; eat meat=manges de la viande
@heure|A1|Telling the time|L'heure|Il est + number + heures; et demie = half past, et quart = a quarter past.
It is # o'clock=Il est # heures
It is half past #=Il est # heures et demie
It is a quarter past #=Il est # heures et quart
at # o'clock=à # heures
It is noon=Il est midi
#two=deux; three=trois; four=quatre; five=cinq; six=six; seven=sept; eight=huit; nine=neuf; ten=dix
@jours|A1|Days of the week|Les jours|No word for "on": lundi = on Monday, le lundi = on Mondays. No capital letter.
Today is #=[Aujourd'hui, c'est|Nous sommes|On est|Aujourd'hui, nous sommes|Aujourd'hui, on est] #
Tomorrow is #=[Demain, c'est|Demain, nous sommes|Demain, on est] #
I work on #=Je travaille #
every #=[tous les #s|chaque #]
#Monday=lundi; Tuesday=mardi; Wednesday=mercredi; Thursday=jeudi; Friday=vendredi; Saturday=samedi
@aiminf|A1|To like doing|Aimer + infinitif|The second verb stays in the infinitive, without a preposition.
I like to #=J'aime #
He likes to #=Il aime #
We don't like to #=[Nous n'aimons pas|On n'aime pas] #
Do you like to #?=[Est-ce que tu aimes|Tu aimes|Aimes-tu] #
#read=lire; cook=[cuisiner|faire la cuisine]; sleep=dormir; travel=voyager; dance=danser; swim=nager
@modal|A1|Want, can, must|Vouloir, pouvoir, devoir|je veux, je peux, je dois + infinitive.
I want to #=Je veux #
Can you #?=[Peux-tu|Tu peux|Est-ce que tu peux] #
We can't #=[Nous ne pouvons pas|On ne peut pas] #
They must #=[Ils|Elles] doivent #
#leave=partir; eat=manger; sleep=dormir; come=venir; wait=attendre; pay=payer; stay=rester
@metier|A1|Jobs without "a"|Les métiers|No article before a job after être: je suis médecin.
I am a #=Je suis #
He is a #=Il est #
I am not a #=Je ne suis pas #
Are you a #?=[Est-ce que tu es|Tu es|Es-tu] #
#doctor=[médecin|docteur]; teacher=[professeur|professeure|prof]; student=[étudiant|étudiante]; cook=[cuisinier|cuisinière]; nurse=[infirmier|infirmière]
@pays|A1|In a country or city|En, au, aux, à|en + feminine country, au + masculine, aux + plural, à + city.
I live #=[J'habite|Je vis] #
We travel #=[Nous voyageons|On voyage] #
He works #=Il travaille #
#in France=en France; in Iran=en Iran; in Canada=au Canada; in the United States=aux États-Unis; in Paris=à Paris; in Italy=en Italie; in Japan=au Japon
@avoirfaim|A1|Hungry, cold, afraid|Avoir faim, froid, peur|French "has" these feelings: j'ai faim, tu as froid.
I am #=J'ai #
He is #=Il a #
We aren't #=[Nous n'avons pas|On n'a pas] #
Are you #?=[Est-ce que tu as|Tu as|As-tu] #
#hungry=faim; thirsty=soif; cold=froid; hot=chaud; sleepy=sommeil; afraid=peur
@tonic|A2|Me, him, them after a preposition|Moi, lui, eux|After avec, pour, chez… and on its own: moi, toi, lui, elle, nous, vous, eux, elles.
with #=avec #
for #=pour #
without #=sans #
# too=# aussi
It is for #=C'est pour #
#me=moi; you=toi; him=lui; her=elle; us=nous; them=[eux|elles]
@coi|A2|To him, to them|Lui, leur|The indirect pronoun goes before the verb: je lui parle.
I speak to #=Je # parle
He writes to #=Il # écrit
We answer #=[Nous|On] # [répondons|répond]
She calls #=Elle # téléphone
#him=lui; them=leur; you=te; you (pl.)=vous
@py|A2|There: y|Le pronom y|y replaces a place (à, dans, chez…) and goes before the verb.
I go there=[J'y vais|Je vais là-bas]
We go there=[Nous y allons|On y va]
I don't go there=Je n'y vais pas
She lives there=Elle y [habite|vit]
They work there=[Ils|Elles] y travaillent
You go there=Tu y vas
I think about it=J'y pense
I went there=J'y suis [allé|allée]
He goes there #=Il y va #
#today=aujourd'hui; tomorrow=demain; often=souvent; on Monday=lundi
@pen|A2|Some of it: en|Le pronom en|en replaces de + noun, and the noun after a number.
I want some of it=J'en veux
I don't have any=Je n'en ai pas
He takes some of it=Il en prend
I have # of them=J'en ai #
He buys # of them=Il en achète #
We eat # of them=[Nous en mangeons|On en mange] #
#two=deux; three=trois; four=quatre; ten=dix; many=beaucoup; six=six
@adv|A2|Slowly, quickly|Les adverbes en -ment|Feminine adjective + -ment: lente → lentement. Irregular: bien, mal, vite.
He speaks #=Il parle #
She works #=Elle travaille #
I read #=Je lis #
#slowly=lentement; quickly=[rapidement|vite]; calmly=calmement; well=bien; badly=mal; seriously=sérieusement
@quant|A2|A lot of, enough of|Beaucoup de, assez de|After a quantity always de, never des or du.
a lot of #=beaucoup #
not enough #=pas assez #
too much #=trop #
We have a lot of #=[Nous avons|On a] beaucoup #
#bread=de pain; water=d'eau; time=de temps; money=d'argent; work=de travail; sugar=de sucre
@ord|A2|First, second, third|Premier, deuxième|Number + -ième; "first" is premier, première.
the # day=le # jour
the # floor=le # étage
the # street=la # rue
the first time=la première fois
the first day=le premier jour
#second=[deuxième|second|seconde]; third=troisième; fourth=quatrième; fifth=cinquième; sixth=sixième
@venirde|A2|I have just …|Venir de|venir in the present + de + infinitive.
I have just #=Je viens #
He has just #=Il vient #
We have just #=[Nous venons|On vient] #
They have just #=[Ils|Elles] viennent #
#eaten=de manger; arrived=d'arriver; left=de partir; finished=de finir; understood=de comprendre; slept=de dormir
@entrain|A2|I am busy doing|Être en train de|être en train de + infinitive stresses that it is happening now.
I am in the middle of #=Je suis en train #
She is in the middle of #=Elle est en train #
We are in the middle of #=[Nous sommes|On est] en train #
#eating=de manger; working=de travailler; cooking=[de cuisiner|de faire la cuisine]; reading=de lire; writing=d'écrire
@ilyaago|A2|Ago|Il y a + durée|il y a + a length of time = ago; the verb is in the past.
# ago=il y a #
I arrived # ago=Je suis [arrivé|arrivée] il y a #
He left # ago=Il est parti il y a #
#two days=deux jours; a week=une semaine; three months=trois mois; a year=un an; an hour=une heure
@depuis|A2|For, since|Depuis|depuis + present for something that still goes on.
I have lived here for #=[J'habite|Je vis] ici depuis #
We have been waiting for #=[Nous attendons|On attend] depuis #
He has been working for #=Il travaille depuis #
since yesterday=depuis hier
#two years=deux ans; a week=une semaine; three days=trois jours; an hour=une heure; a long time=longtemps
@negplus|A2|Nothing, nobody, no longer|Rien, personne, plus|ne … rien, ne … personne, ne … plus, ne … jamais take the place of pas.
I no longer #=Je ne # plus
I never #=Je ne # jamais
I eat nothing=Je ne mange rien
Nobody comes=Personne ne vient
He sees nobody=Il ne voit personne
I only have one book=Je n'ai qu'un livre
#smoke=fume; work=travaille; sleep=dors; drink=bois; read=lis
@que|A2|Than, as … as|Plus … que, aussi … que|plus / moins / aussi + adjective + que; "better" is meilleur.
He is # than me=Il est # que moi
She is as big as me=Elle est aussi grande que moi
He is as rich as you=Il est aussi riche que toi
You are # than him=Tu es # que lui
#taller=[plus grand|plus grande]; younger=plus jeune; older=[plus âgé|plus vieux|plus âgée|plus vieille]; richer=plus riche; less rich=moins riche; better=[meilleur|meilleure]
@tout|A2|All, every, whole|Tout, toute, tous, toutes|tout agrees with the noun and stands before the article.
I know all the #=Je connais #
Where are all the #?=Où sont #
every day=[tous les jours|chaque jour]
the whole day=toute la journée
the whole city=toute la ville
Everything is ready=Tout est prêt
#children=tous les enfants; women=toutes les femmes; men=tous les hommes; books=tous les livres; keys=toutes les clés
@meteo|A2|The weather|Il fait, il pleut|il fait + adjective; il pleut, il neige.
The weather is #=Il fait #
Yesterday the weather was #=Hier, il [faisait|a fait] #
Tomorrow the weather will be #=Demain, il [fera|va faire] #
It is raining=Il pleut
It is snowing=Il neige
It is windy=[Il y a du vent|Il fait du vent]
#nice=beau; bad=mauvais; hot=chaud; cold=froid; cool=frais
@parceque|A2|Because|Parce que|parce que + sentence; before a vowel parce qu'.
because I am #=parce que je suis #
because he is #=parce qu'il est #
because I am hungry=parce que j'ai faim
because it is raining=parce qu'il pleut
#tired=[fatigué|fatiguée]; sick=malade; ready=[prêt|prête]; alone=[seul|seule]; late=en retard; sad=triste
@relou|B1|Where, when in a relative clause|Où relatif|où stands for a place and also for a time: le jour où.
the city where I #=la ville où je #
the country where I #=le pays où je #
the day when he came=le jour où il est venu
the house where I was born=la maison où je suis [né|née]
#live=[vis|habite]; work=travaille; sleep=dors; go=vais; eat=mange
@dont|B1|Of which, whose|Dont|dont replaces de + noun: parler de, avoir besoin de.
# I need=# dont j'ai besoin
# he is talking about=# dont il parle
the dog I am afraid of=le chien dont j'ai peur
#the book=le livre; the money=l'argent; the letter=la lettre; the house=la maison; the dog=le chien
@cequi|B1|What (that which)|Ce que, ce qui|ce que + subject, ce qui when it is the subject itself.
what I #=ce que je #
I know what I #=Je sais ce que je #
what interests me=ce qui m'intéresse
what he says=ce qu'il dit
#want=veux; see=vois; say=dis; do=fais; read=lis; eat=mange
@quandfut|B1|When + future|Quand + futur|French uses the future after quand when you mean the future.
when you # (future)=quand tu #
When you come, we will eat=Quand tu viendras, [nous mangerons|on mangera]
when he arrives (future)=quand il arrivera
#come=viendras; arrive=arriveras; leave=partiras; finish=finiras; sleep=dormiras
@sipres|B1|If (possible)|Si + présent|si + present, then the future. si + il becomes s'il.
if you #=si tu #
if he comes=s'il vient
If it rains, I will stay=S'il pleut, je resterai
If you come, I will go=Si tu viens, [j'irai|je partirai]
#come=viens; want=veux; can=peux; leave=pars; eat=manges; work=travailles
@gerond|B1|While / by doing|Le gérondif|en + -ant for two actions of the same person.
while #=en #
He sings while #=Il chante en #
I learn by #=J'apprends en #
#eating=mangeant; working=travaillant; walking=marchant; reading=lisant; listening=écoutant; playing=jouant
@quandimpf|B1|When I was …|Quand j'étais|Background in the past takes the imperfect.
when I was #=quand j'étais #
when he was #=quand il était #
When I was young, I used to sing=Quand j'étais jeune, je chantais
#a child=enfant; young=jeune; sick=malade; small=[petit|petite]; a student=[étudiant|étudiante]
@pourinf|B1|In order to|Pour + infinitif|pour + infinitive gives the purpose.
in order to #=[pour|afin de] #
I work in order to #=Je travaille pour #
He came to #=Il est venu [pour |]#
#learn=apprendre; eat=manger; live=vivre; travel=voyager; help=aider; understand=comprendre
@avantde|B1|Before and after doing|Avant de, après avoir|avant de + infinitive; après + avoir or être + participle.
before #=avant #
I wash before #=Je me lave avant #
after eating=après avoir mangé
after sleeping=après avoir dormi
after leaving=après être [parti|partie]
#eating=de manger; leaving=de partir; sleeping=de dormir; working=de travailler; coming=de venir
@sansinf|B1|Without doing|Sans + infinitif|sans is followed by the infinitive.
without #=sans #
He left without #=Il est parti sans #
#paying=payer; talking=parler; waiting=attendre; eating=manger; understanding=comprendre; laughing=rire
@faut|B1|One must|Il faut|il faut + infinitive for a general rule.
It is necessary to #=[Il faut|Il est nécessaire de] #
You must not #=[Il ne faut pas|Tu ne dois pas|Vous ne devez pas] #
It will be necessary to #=[Il faudra|Il va falloir] #
You must not smoke=[Il ne faut pas|Tu ne dois pas|Vous ne devez pas] fumer
#work=travailler; wait=attendre; pay=payer; leave=partir; sleep=dormir; speak=parler
@celui|B1|This one, the one who|Celui, celle|celui, celle, ceux, celles + -ci, de or qui.
the one who #=[celui|celle] qui #
this one=[celui-ci|celle-ci]
that one=[celui-là|celle-là]
my brother's (one)=[celui|celle] de mon frère
those who sing=[ceux|celles] qui chantent
#sings=chante; works=travaille; comes=vient; laughs=rit; waits=attend
@possp|B1|Mine, yours|Le mien, à moi|le mien, la mienne agree with the thing; être à moi also works.
It is #=C'est #
This isn't #=Ce n'est pas #
Is it #?=[Est-ce que c'est|C'est|Est-ce] #
#mine=[le mien|la mienne|à moi]; yours=[le tien|la tienne|à toi]; his=[le sien|la sienne|à lui]; ours=[le nôtre|la nôtre|à nous]; theirs=[le leur|la leur|à eux|à elles]
@nini|B1|Neither … nor, either … or|Ni … ni, soit … soit|ni … ni keeps the article of definite nouns.
neither the tea nor #=ni le thé ni #
I like neither the tea nor #=Je n'aime ni le thé ni #
either the tea or #=soit le thé, soit #
#the coffee=le café; the milk=le lait; the wine=le vin; the bread=le pain; the fish=le poisson
@dblpron|B2|It to him, it to me|Deux pronoms|me, te, nous, vous come before le, la, les; lui and leur after them.
I give it to him=Je [le|la] lui donne
He gives it to me=Il me [le|la] donne
I give it to you=Je te [le|la] donne
She shows it to us=Elle nous [le|la] montre
He gives it to them=Il [le|la] leur donne
I give them to him=Je les lui donne
I send it to you=Je te l'envoie
I say it to him #=Je le lui dis #
#today=aujourd'hui; often=souvent; now=maintenant; tomorrow=demain
@siimp|B2|If I had …, I would|Si + imparfait|si + imperfect, then the conditional. Never the conditional after si.
If I had money, I would #=Si j'avais de l'argent, je #
If I were rich, I would #=Si j'étais riche, je #
If you came, I would be happy=Si tu venais, je serais [content|contente|heureux|heureuse]
#travel=voyagerais; leave=partirais; work less=travaillerais moins; sleep=dormirais
@sipqp|B2|If I had known|Si + plus-que-parfait|The missed chance: si + pluperfect, then the past conditional.
If I had known, I would have #=Si j'avais su, #
If you had come, we would have eaten=Si tu étais [venu|venue], [nous aurions|on aurait] mangé
#come=je serais [venu|venue]; waited=j'aurais attendu; left=je serais [parti|partie]; eaten=j'aurais mangé; paid=j'aurais payé
@devpas|B2|Should have, could have|J'aurais dû, j'aurais pu|Past conditional of devoir / pouvoir + infinitive.
I should have #=J'aurais dû #
You could have #=[Tu aurais|Vous auriez] pu #
We should have #=[Nous aurions|On aurait] dû #
#left=partir; waited=attendre; paid=payer; eaten=manger; come=venir; slept=dormir
@bienque|B2|Although|Bien que + subjonctif|bien que and quoique take the subjunctive.
although I am #=[bien que|quoique] je sois #
although he is #=[bien qu'il|quoiqu'il] soit #
although you are #=[bien que|quoique] tu sois #
#tired=[fatigué|fatiguée]; sick=malade; rich=riche; young=jeune; busy=[occupé|occupée]
@pourque|B2|So that|Pour que + subjonctif|Two different subjects: pour que + subjunctive.
so that you #=[pour|afin] que tu #
I speak slowly so that you #=Je parle lentement [pour|afin] que tu #
so that he understands=[pour|afin] qu'il comprenne
#understand=comprennes; come=viennes; can sleep=puisses dormir; know=saches; learn=apprennes
@subjemo|B2|Glad that, afraid that|Émotion + subjonctif|After a feeling + que comes the subjunctive.
I'm glad that you #=Je suis [content|contente|heureux|heureuse] que tu #
I'm sad that you #=Je suis triste que tu #
I'm afraid that he is sick=J'ai peur qu'il [ne |]soit malade
#are here=sois [là|ici]; are leaving=partes; can come=puisses venir; know=saches; are sick=sois malade
@doute|B2|I don't think that|Doute + subjonctif|After doubt or a denied opinion: subjunctive.
I don't think that he is #=Je ne [crois|pense] pas qu'il soit #
It is possible that he is #=Il est possible qu'il soit #
I doubt that he is #=Je doute qu'il soit #
#tired=fatigué; sick=malade; ready=prêt; rich=riche; here=[là|ici]
@avantque|B2|Before he …, until he …|Avant que, jusqu'à ce que|Both take the subjunctive; ne after avant que is optional.
before he #=avant qu'il [ne |]#
until he #=jusqu'à ce qu'il #
#comes=vienne; leaves=parte; arrives=arrive; eats=mange; finishes=finisse; understands=comprenne
@discind|B2|He said that …|Le discours indirect|After a past verb: present → imperfect, future → conditional.
He said that he #=Il a dit qu'il #
She said that she was sick=Elle a dit qu'elle était malade
I said that I would come=J'ai dit que je viendrais
#was tired=était fatigué; would come=viendrait; had eaten=avait mangé; would leave=partirait; was working=travaillait; knew=savait
@fairecaus|B2|To make someone do|Faire + infinitif|faire + infinitive; the pronoun goes before faire.
I make him #=Je le fais #
You make me #=[Tu me fais|Vous me faites] #
It makes us #=[Ça|Cela] nous fait #
I had the car repaired=J'ai fait réparer la voiture
#laugh=rire; wait=attendre; work=travailler; cry=pleurer; think=réfléchir; eat=manger
@ppavoir|B2|Agreement after que|L'accord du participe|With avoir the participle agrees with an object that stands before it.
the letter that I wrote=la lettre que j'ai écrite
the apples that I ate=les pommes que j'ai mangées
the house that he bought=la maison qu'il a achetée
the books that I read (past)=les livres que j'ai lus
the car that we sold=la voiture [que nous avons|qu'on a] vendue
the girl that I saw=la fille que j'ai vue
the # that I lost=# que j'ai [perdue|perdu]
#key=la clé; letter=la lettre; bag=le sac; photo=la photo
@malgre|B2|In spite of|Malgré|malgré + noun, without de.
in spite of #=malgré #
We left in spite of #=[Nous sommes partis|On est partis|Nous sommes parties] malgré #
in spite of everything=malgré tout
#the rain=la pluie; the cold=le froid; the noise=le bruit; the price=le prix; the war=la guerre; the snow=la neige
@plusplus|B2|More and more, the more …|De plus en plus|de plus en plus + adjective; plus …, plus … without article.
more and more #=de plus en plus #
less and less #=de moins en moins #
The more I read, the more I understand=Plus je lis, plus je comprends
The more I eat, the more I sleep=Plus je mange, plus je dors
#expensive=[cher|chère]; difficult=difficile; cold=[froid|froide]; tired=[fatigué|fatiguée]; quickly=[vite|rapidement]
@futant|B2|I will have done|Le futur antérieur|Future of avoir or être + participle.
I will have #=J'aurai #
We will have #=[Nous aurons|On aura] #
when you have # (future)=quand tu auras #
He will have left=Il sera parti
#finished=fini; eaten=mangé; slept=dormi; read=lu; understood=compris; paid=payé
`;
CFG.spoken=[];
