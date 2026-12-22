// More grammar topics, as sentence patterns. A topic starts with  @key|level|English name|Persian name|explanation
// then patterns  English = Persian,  and one line  #a=…; b=…  whose pairs replace the # in the patterns.
// (x) may be left out, [a|b] are equally right; the first form is the one shown.
CFG.grammar=String.raw`
@have|A1|To have|داشتن|dāshtan has no mi- in the present: dāram, dāri, dārad. The negative is nadāram.
I have #=(من) # دارم
She has #=(او) # دارد
We have #=(ما) # داریم
I don't have #=(من) # ندارم
Do you have #?=(آیا) (تو) # داری
#a book=(یک) کتاب; a car=(یک) ماشین; a brother=(یک) برادر; a sister=(یک) خواهر; a question=(یک) سوال; a ticket=(یک) بلیت
@there|A1|There is / there isn't|هست / نیست|hast = there is, nist = there isn't. The thing comes first: āb hast.
There is #=# هست
There is no #=# نیست
Is there any #?=(آیا) # هست
There was no #=# نبود
#tea=چای; water=آب; bread=نان; milk=شیر; time=وقت; coffee=قهوه
@too|A1|Too, also|هم|ham follows the word it belongs to: man ham.
# too=# هم
for # too=برای # هم
with # too=با # هم
#me=من; you=تو; us=ما; them=آنها; my friend=دوستم; my mother=مادرم
@withp|A1|With, from, for + person|با، از، برای|These words come before the person: bā man, az to, barāye u.
with #=با #
from #=از #
for #=برای #
without #=بدون #
#me=من; you=تو; him=او; us=ما; them=آنها; my father=پدرم
@indef|A1|A / an|یک / ـی|Use yek before the noun, or an unstressed -i after it: yek ketāb or ketābi.
a #=[یک #|#ی]
a good #=[یک # خوب|# خوبی|یک # خوبی]
a big #=[یک # بزرگ|# بزرگی|یک # بزرگی]
#book=کتاب; city=شهر; girl=دختر; boy=پسر; man=مرد; tree=درخت; car=ماشین
@time|A1|Telling the time|ساعت چند است|sā'at + number + ast. Half past is o nim, a quarter past is o rob'.
It is # o'clock=ساعت # است
at # o'clock=[ساعت #|در ساعت #]
It is half past #=ساعت # و نیم است
It is a quarter past #=ساعت # و ربع است
#two=دو; three=سه; four=چهار; five=پنج; six=شش; seven=هفت; eight=هشت; nine=نه; ten=ده
@days|A1|Days of the week|روزهای هفته|The week starts on shanbe (Saturday); the next days count up from it: yek-shanbe, do-shanbe…
Today is #=امروز # است
Tomorrow is #=فردا # است
Yesterday was #=دیروز # بود
#Saturday=شنبه; Sunday=یکشنبه; Monday=دوشنبه; Tuesday=سه‌شنبه; Wednesday=چهارشنبه; Thursday=پنج‌شنبه; Friday=جمعه
@job|A1|Jobs without "a"|شغل‌ها|No word for "a" with a job: man mo'allem hastam.
I am a #=(من) [# هستم|#م]
He is a #=(او) # است
Are you a #?=(آیا) (تو) [# هستی|#ی]
I am not a #=(من) # نیستم
#teacher=معلم; doctor=[دکتر|پزشک]; engineer=مهندس; cook=آشپز; worker=کارگر; nurse=پرستار
@like|A1|To like|دوست داشتن|dust dāshtan: only dāram changes. The thing liked comes first.
I like #=(من) #[| را] دوست دارم
Do you like #?=(آیا) (تو) #[| را] دوست داری
We don't like #=(ما) #[| را] دوست نداریم
He likes #=(او) #[| را] دوست دارد
#tea=چای; coffee=قهوه; music=موسیقی; milk=شیر; rice=برنج; fish=ماهی; snow=برف
@yesno|A1|Yes/no questions|آیا|Word order stays the same; your voice rises, or you put āyā in front.
Are you #?=(آیا) (تو) [# هستی|#ی|#ای]
Is he #?=(آیا) (او) # است
Are you (pl.) #?=(آیا) (شما) [# هستید|#ید|#اید]
Are they #?=(آیا) (آنها) [# هستند|#ند|#اند]
#tired=خسته; sick=مریض; ready=آماده; hungry=گرسنه; alone=تنها; angry=عصبانی
@whose|A2|Mine, yours: māl-e|مالِ|māl-e + person says who owns it: in māl-e man ast.
This is #=این مال # است
This car is #=این ماشین مال # است
It isn't #=مال # نیست
#mine=من; yours=تو; his=او; ours=ما; theirs=آنها; my father's=پدرم
@self|A2|Myself, my own|خودم|khod + possessive ending: khodam, khodat, khodash. After a noun it means "own".
I came myself=(من) خودم آمدم
You came yourself=(تو) خودت آمدی
He came himself=(او) خودش آمد
We came ourselves=(ما) خودمان آمدیم
They came themselves=(آنها) خودشان آمدند
my own #=# خودم
your own #=# خودت
our own #=# خودمان
#room=اتاق; car=ماشین; bed=تخت; city=شهر; work=کار
@objpr|A2|Me, him, them as object|ضمیر مفعولی|Pronoun + rā before the verb, or a short ending on it: u rā didam = didamash.
I saw #=(من) # را دیدم
We saw #=(ما) # را دیدیم
They don't know #=(آنها) # را نمی‌شناسند
He saw me=(او) [من را|مرا] دید
I saw him=[(من) او را دیدم|دیدمش]
#him=او; you=شما; them=آنها; my brother=برادرم; the teacher=معلم
@nothing|A2|Nobody, nothing|هیچ|hich needs a negative verb: hichkas nayāmad (literally "nobody didn't come").
Nobody came=[هیچ‌کس|کسی|هیچکی] نیامد
Nobody is here=[هیچ‌کس|کسی|هیچکی] اینجا نیست
I saw nobody=(من) [هیچ‌کس|کسی|هیچکی] را ندیدم
I ate nothing=(من) [هیچ چیز|هیچی|چیزی] نخوردم
I said nothing=(من) [هیچ چیز|هیچی|چیزی] نگفتم
There is nothing here=اینجا [هیچ چیز|هیچی|چیزی] نیست
I have no #=(من) (هیچ) # ندارم
#money=پول; time=وقت; bread=نان; work=کار; problem=مشکلی
@some|A2|Some, a few|چند|chand + singular noun: chand ketāb. Speech adds tā.
some #=[چند|چند تا] #
I have some #=(من) [چند|چند تا] # دارم
some of the #=[بعضی از|چند تا از] #ها
#books=کتاب; cities=شهر; trees=درخت; flowers=گل; questions=سوال
@quant|A2|A lot, a little, enough|خیلی، کمی، کافی|kheyli or ziyād, kami or yek kam, kāfi. In daily speech kheyli may stand before the noun.
a lot of #=[خیلی #|# زیاد|# زیادی|مقدار زیادی #]
a little #=[کمی|یک کم|مقداری] #
There is enough #=# کافی هست
There is a little #=[کمی|یک کم] # هست
#water=آب; tea=چای; bread=نان; milk=شیر; time=وقت; sugar=شکر
@ord|A2|First, second, third|اول، دوم، سوم|Number + -om after the noun: ruz-e dovvom. "First" is avval.
the # day=روز #
the # lesson=درس #
the # time=[بار|دفعه] #
the # week=هفته #
#first=اول; second=دوم; third=سوم; fourth=چهارم; fifth=پنجم; sixth=ششم
@freq|A2|Always, usually, never|همیشه، معمولا، هیچ‌وقت|They stand before the verb phrase. "Never" (hichvaght) also needs a negative verb.
He # works=(او) # کار می‌کند
I # drink tea=(من) # چای می‌خورم
We # go home=(ما) # [به خانه|خانه] می‌رویم
I never drink coffee=(من) [هیچ‌وقت|هرگز] قهوه نمی‌خورم
He never works=(او) [هیچ‌وقت|هرگز] کار نمی‌کند
#always=همیشه; usually=معمولا; sometimes=[گاهی|بعضی وقت‌ها|گاهی اوقات]; often=[اغلب|بیشتر وقت‌ها]
@fromto|A2|From … to|از … تا|az … tā works for place and time: az injā tā khāne, az sobh tā shab.
from # to school=از # تا مدرسه
from # to the park=از # تا پارک
from morning to night=از صبح تا شب
from Saturday to Friday=از شنبه تا جمعه
from two to four=از دو تا چهار
#here=اینجا; home=خانه; the station=ایستگاه; the city=شهر; the hotel=هتل
@ago|A2|Ago, from now|پیش / دیگر|Time + pish = ago; time + digar = from now.
# ago=# [پیش|قبل]
I came # ago=(من) # [پیش|قبل] آمدم
# from now=# دیگر
#two days=دو روز; a week=یک هفته; three months=سه ماه; a year=یک سال; an hour=یک ساعت
@because|A2|Because|چون|chon or barāye inke introduces the reason.
because I am #=[چون|برای اینکه|زیرا] [# هستم|#م|#ام]
because he is #=[چون|برای اینکه|زیرا] (او) # است
because we were #=[چون|برای اینکه|زیرا] (ما) # بودیم
because I don't have money=[چون|برای اینکه|زیرا] پول ندارم
#tired=خسته; sick=مریض; hungry=گرسنه; happy=خوشحال; alone=تنها
@conj|A2|And, but, or|و، ولی، یا|va (often -o in speech), vali or ammā, yā.
small but #=کوچک [ولی|اما] #
It is small but #=کوچک است [ولی|اما] #
tea or coffee=چای یا قهوه
today or tomorrow=امروز یا فردا
bread and water=نان و آب
#beautiful=[زیبا|قشنگ]; good=خوب; clean=تمیز; expensive=گران; old=قدیمی
@wantn|A2|To want something|خواستن|khāstan: mikhāham, mikhāhi, mikhāhad. Spoken mikhām, mikhāy.
I want #=(من) # می‌خواهم
Do you want #?=(آیا) (تو) # می‌خواهی
We don't want #=(ما) # نمی‌خواهیم
He wants #=(او) # می‌خواهد
#tea=چای; water=آب; coffee=قهوه; bread=نان; a ticket=(یک) بلیت; help=کمک
@lets|A2|Let's|بیا + التزامی|biyā (or biyāyid) + be-form with -im: biyā beravim.
Let's #=[بیا|بیایید|بیاین|] #
Let's not go=[بیا|بیایید|بیاین|] نرویم
#go=برویم; eat=بخوریم; play=بازی کنیم; start=شروع کنیم; sit down=بنشینیم; wait=صبر کنیم; dance=برقصیم
@please|A2|Polite requests|لطفا|lotfan + imperative with -id (polite) or without (to a friend).
Please #=لطفا #
Please don't go=لطفا [نروید|نرو]
#wait=[صبر کنید|صبر کن]; sit down=[بنشینید|بنشین|بشین]; help=[کمک کنید|کمک کن]; write=[بنویسید|بنویس]; come=[بیایید|بیا]; read=[بخوانید|بخوان]; speak slowly=[آهسته|آرام] [صحبت کنید|صحبت کن|حرف بزنید|حرف بزن]
@had|A2|I had|داشتم|Past of dāshtan: dāshtam, dāshti, dāsht. No mi-.
I had #=(من) # داشتم
He had #=(او) # داشت
We didn't have #=(ما) # نداشتیم
They had #=(آنها) # داشتند
#a car=(یک) ماشین; a dog=(یک) سگ; a garden=(یک) باغ; money=پول; time=وقت; a question=(یک) سوال
@weather|A2|The weather|هوا|havā … ast; rain and snow "come": bārān miāyad.
The weather is #=هوا # است
Yesterday the weather was #=دیروز هوا # بود
It is raining=باران [می‌آید|می‌بارد]
It is snowing=برف [می‌آید|می‌بارد]
It is windy=باد [می‌آید|می‌وزد]
#good=خوب; bad=بد; cold=سرد; warm=گرم; cloudy=ابری; sunny=آفتابی
@when|B1|When (in the past)|وقتی که|vaghti (ke) + past tense.
when I was #=[وقتی|وقتی که] (من) # بودم
when he was #=[وقتی|وقتی که] (او) # بود
when I got home=[وقتی|وقتی که] [به خانه|خانه] رسیدم
when he came=[وقتی|وقتی که] (او) آمد
#a child=بچه; young=جوان; sick=مریض; alone=تنها; a student=[دانشجو|دانش‌آموز]
@ifreal|B1|If (possible)|اگر + التزامی|agar + be-form for something that may happen: agar biyāyi.
if you #=اگر (تو) #
If you come, I will go=اگر بیایی (من) می‌روم
if he comes=اگر (او) بیاید
if you don't come=اگر نیایی
#come=بیایی; go=بروی; want=بخواهی; can=بتوانی; see=ببینی; work=کار کنی; eat=بخوری
@relwho|B1|The man who …|مردی که|Noun + -i + ke: mardi ke āmad.
the man who #=مردی که #
the woman who #=زنی که #
the person who #=[کسی|شخصی|فردی] که #
#came=آمد; went=رفت; works here=اینجا کار می‌کند; sings=[آواز می‌خواند|می‌خواند]; laughed=خندید; called=[زنگ زد|تلفن کرد]
@relthat|B1|The book that I …|کتابی که|When the noun is the object, rā may follow it: ketābi (rā) ke kharidam.
the book that I #=کتابی [که|را که] (من) #
the thing that I #=چیزی [که|را که] (من) #
#bought=خریدم; saw=دیدم; have=دارم; want=می‌خواهم; lost=گم کردم; found=پیدا کردم
@thatcl|B1|I think that …|فکر می‌کنم که|ke joins the sentences and may be dropped.
I think he is #=(من) فکر می‌کنم [که |](او) # است
I know he is #=(من) می‌دانم [که |](او) # است
He says he is #=(او) می‌گوید [که |]# است
#tired=خسته; sick=مریض; busy=[مشغول|گرفتار]; ready=آماده; hungry=گرسنه; happy=خوشحال
@purpose|B1|In order to|تا / برای اینکه|tā, ke or barāye inke + be-form gives the purpose.
I came to #=(من) آمدم [تا|که|برای اینکه|] #
I want to stay to #=می‌خواهم بمانم [تا|که|برای اینکه] #
#help=کمک کنم; learn=یاد بگیرم; work=کار کنم; eat=[بخورم|غذا بخورم]; rest=استراحت کنم; see you=[تو را ببینم|ببینمت|شما را ببینم]
@before|B1|Before I …|قبل از اینکه|ghabl az inke is always followed by the be-form, also for the past.
before I #=[قبل|پیش] از [اینکه|آنکه] #
before you come=[قبل|پیش] از [اینکه|آنکه] بیایی
before he goes=[قبل|پیش] از [اینکه|آنکه] برود
#go=بروم; sleep=بخوابم; come=بیایم; eat=[بخورم|غذا بخورم]; speak=[حرف بزنم|صحبت کنم]
@mustnot|B1|Must not, need not|نباید / لازم نیست|nabāyad = must not; lāzem nist = need not. Both take the be-form.
You must not #=(تو) نباید #
You don't have to #=(تو) [لازم نیست|مجبور نیستی] #
#go=بروی; come=بیایی; wait=صبر کنی; cry=گریه کنی; work=کار کنی; pay=[پول بدهی|پرداخت کنی]
@couldp|B1|Could, wanted to (past)|می‌توانستم، می‌خواستم|The first verb goes to the past, the second stays in the be-form.
I couldn't #=(من) [نمی‌توانستم|نتوانستم] #
I wanted to #=(من) می‌خواستم #
I had to #=(من) مجبور [بودم|شدم] #
#come=بیایم; sleep=بخوابم; go=بروم; speak=[حرف بزنم|صحبت کنم]; stay=بمانم; help=کمک کنم
@both|B1|Both, neither, either|هم…هم، نه…نه، یا…یا|The word is simply repeated before each item.
both tea and #=هم چای [و |]هم #
neither tea nor #=نه چای [و |]نه #
either tea or #=یا چای یا #
#coffee=قهوه; water=آب; milk=شیر; bread=نان; fruit=میوه
@than|B1|Than|از|az + the thing compared, then adjective + -tar: az man bozorgtar.
He is # than me=(او) [از من # است|# از من است]
You are # than him=(تو) [از او # هستی|# از او هستی]
Today is better than yesterday=امروز [بهتر از دیروز است|از دیروز بهتر است]
#taller=[بلندتر|قدبلندتر]; older=[بزرگتر|مسن‌تر]; younger=[کوچکتر|جوان‌تر]; better=بهتر; stronger=قوی‌تر; richer=[پولدارتر|ثروتمندتر]
@likeas|B1|Like, as … as|مثل، به اندازهٔ|mesl-e = like; be andāze-ye … = as … as.
like #=مثل #
He is like #=(او) مثل # است
as big as #=به [اندازه|اندازهٔ|اندازه‌ی] # بزرگ
#me=من; you=تو; my father=پدرم; a child=(یک) بچه; us=ما
@still|B1|Still, not yet|هنوز|hanuz = still; with a negative verb it means "not yet".
I am still #=(من) هنوز [# هستم|#م|#ام]
He is still #=(او) هنوز # است
He hasn't come yet=(او) هنوز [نیامده است|نیامده|نیامد]
I haven't eaten yet=(من) هنوز [نخورده‌ام|نخوردم|غذا نخورده‌ام|غذا نخوردم]
#tired=خسته; sick=مریض; hungry=گرسنه; here=اینجا; young=جوان
@since|B1|For two years now|دو سال است که|Persian uses the present for something that still goes on: do sāl ast ke injā hastam.
I have been here for #=# است [که |](من) اینجا هستم
I have worked here for #=# است [که |](من) اینجا کار می‌کنم
We have waited for #=# است [که |](ما) [صبر می‌کنیم|منتظریم|منتظر هستیم]
#two years=دو سال; a week=یک هفته; three days=سه روز; an hour=یک ساعت; five months=پنج ماه
@infn|B1|The infinitive as a noun|مصدر|The -an form is a noun: khāndan khub ast; ba'd az khordan.
# is good=# خوب است
# is difficult=# [سخت|مشکل|دشوار] است
before #=[قبل|پیش] از #
after #=[بعد|پس] از #
#reading=خواندن; writing=نوشتن; learning=یاد گرفتن; sleeping=خوابیدن; swimming=[شنا کردن|شنا]; working=کار کردن
@ifunreal|B2|If I were …|اگر … بودم|For something unreal both verbs are past, the second with mi-: agar vaght dāshtam, miāmadam.
if I were #=اگر (من) # بودم
If I had time, I would come=اگر وقت داشتم [می‌آمدم|میومدم]
If I had money, I would travel=اگر پول داشتم سفر می‌کردم
If I were there, I would help=اگر آنجا بودم کمک می‌کردم
#rich=[پولدار|ثروتمند]; young=جوان; there=آنجا; you=[جای تو|به جای تو|تو]; alone=تنها
@ifpast|B2|If I had known …|اگر می‌دانستم|The missed chance: mi- + past in both parts.
If I had known, I would have #=اگر می‌دانستم #
If you had come, I would have been happy=اگر [آمده بودی|می‌آمدی] خوشحال می‌شدم
#come=می‌آمدم; said it=[می‌گفتم|آن را می‌گفتم]; waited=صبر می‌کردم; helped=کمک می‌کردم; gone=می‌رفتم
@wish|B2|I wish|کاش|kāsh + past for what is not so; kāsh + be-form for what may still happen.
I wish I were #=[کاش|ای کاش|کاشکی] (من) # بودم
I wish you were here=[کاش|ای کاش|کاشکی] (تو) اینجا بودی
I wish he would come=[کاش|ای کاش|کاشکی] (او) بیاید
I wish I had money=[کاش|ای کاش|کاشکی] پول داشتم
#young=جوان; there=آنجا; a child=بچه; rich=[پولدار|ثروتمند]; taller=[بلندتر|قدبلندتر]
@although|B2|Although|با اینکه|bā inke, agarche or harchand + a normal sentence.
although I am #=[با اینکه|با این که|اگرچه|هرچند] (من) [# هستم|#م|#ام]
although he is #=[با اینکه|با این که|اگرچه|هرچند] (او) # است
although we were #=[با اینکه|با این که|اگرچه|هرچند] (ما) # بودیم
#tired=خسته; sick=مریض; young=جوان; busy=[مشغول|گرفتار]; alone=تنها
@caus|B2|To make someone do|سببی|-āndan makes a causing verb: khandidan → khandāndan, tarsidan → tarsāndan.
He made us laugh=(او) ما را خنداند
You scared me=(تو) [مرا|من را] ترساندی
I put the child to sleep=(من) بچه را خواباندم
He scared the cat=(او) گربه را ترساند
They made me laugh=(آنها) [مرا|من را] خنداندند
I made him laugh=[(من) او را خنداندم|خنداندمش]
@report|B2|He said that he was|نقل قول|Persian usually keeps the speaker's own tense: goft khaste ast.
He said he was #=(او) گفت [که |]# [است|بود]
They said they were #=(آنها) گفتند [که |]# [هستند|بودند]
I said I was #=(من) گفتم [که |]# [هستم|بودم]
#tired=خسته; sick=مریض; ready=آماده; busy=[مشغول|گرفتار]; happy=خوشحال
@prefer|B2|To prefer|ترجیح دادن|tarjih midaham + be-form, or noun + rā.
I prefer to #=(من) ترجیح می‌دهم [که |]#
I prefer not to come=(من) ترجیح می‌دهم [که |]نیایم
He prefers tea=(او) چای را ترجیح می‌دهد
#go=بروم; stay=بمانم; wait=صبر کنم; read=بخوانم; sleep=بخوابم; work=کار کنم
@seem|B2|It seems|به نظر رسیدن|be nazar + adjective + miresad / miāyad.
It seems #=[به نظر # می‌رسد|به نظر # می‌آید|# به نظر می‌رسد|# به نظر می‌آید]
You seem tired=(تو) [خسته به نظر می‌رسی|خسته به نظر می‌آیی|به نظر خسته می‌رسی|به نظر خسته می‌آیی]
It seemed #=[به نظر # می‌رسید|به نظر # می‌آمد|# به نظر می‌رسید|# به نظر می‌آمد]
#difficult=[سخت|مشکل|دشوار]; good=خوب; easy=[آسان|راحت]; expensive=گران; new=[جدید|نو]
@asposs|B2|As … as possible|هرچه … تر|harche + -tar: harche zudtar = as soon as possible.
as # as possible=[هرچه|هر چه] #
The sooner the better=[هرچه|هر چه] زودتر بهتر
The more the better=[هرچه|هر چه] بیشتر بهتر
#quickly=[سریع‌تر|تندتر]; early=زودتر; simple=ساده‌تر; slowly=[آهسته‌تر|آرام‌تر]; near=نزدیک‌تر
@instead|B2|Instead of|به جایِ|be jā-ye + noun or infinitive.
instead of #=[به جای|بجای] #
instead of me=[به جای|بجای] من
I came instead of him=(من) [به جای|بجای] او آمدم
#tea=چای; coffee=قهوه; sleeping=خوابیدن; working=کار کردن; going=رفتن; meat=گوشت
@inspite|B2|In spite of|با وجودِ|bā vojud-e + noun.
in spite of the #=[با وجود|علی‌رغم] #
We went in spite of the #=(ما) [با وجود|علی‌رغم] # رفتیم
in spite of this=[با وجود این|با این وجود]
#rain=باران; snow=برف; cold=سرما; heat=گرما; war=جنگ
@asif|B2|As if|انگار|engār (ke) + sentence.
as if he is #=انگار [که |](او) # است
as if I were #=انگار [که |](من) # بودم
as if you knew=انگار [که |](تو) می‌دانستی
#asleep=خواب; sick=مریض; dead=مرده; alone=تنها; a child=بچه
@passt|B2|Passive in other tenses|مجهول در زمان‌ها|Only shodan changes: sākhte mishavad, sākhte shode ast, sākhte khāhad shod.
The # is being built=# [دارد |]ساخته می‌شود
The # has been built=# ساخته شده [است|]
The # will be built=# ساخته [خواهد شد|می‌شود]
The # was not built=# ساخته نشد
#house=خانه; school=مدرسه; bridge=پل; hospital=بیمارستان; road=[جاده|راه]
@aslong|B2|As long as, until|تا وقتی که|tā vaghti ke = as long as; tā + be-form = until.
as long as I am #=تا [وقتی که|وقتی|زمانی که] (من) # هستم
until he comes=تا [وقتی که |اینکه |](او) بیاید
until you come=تا [وقتی که |اینکه |](تو) بیایی
#here=اینجا; alive=زنده; young=جوان; alone=تنها; sick=مریض
@notonly|B2|Not only … but also|نه تنها … بلکه|na tanhā … balke … ham.
not only tea but also #=نه [تنها|فقط] چای بلکه # [هم|]
not only today but also tomorrow=نه [تنها|فقط] امروز بلکه فردا [هم|]
#coffee=قهوه; water=آب; milk=شیر; bread=نان; fruit=میوه
`;
// everyday spoken forms that count as right wherever the written form is
CFG.spoken=[["می‌خواهم","میخوام"],["می‌خواهی","میخوای"],["می‌خواهد","میخواد"],["نمی‌خواهیم","نمیخوایم"],["می‌رویم","میریم"],["می‌روم","میرم"],["می‌آید","میاد"],["می‌آیی","میای"],["می‌آمدم","میومدم"],["می‌گوید","میگه"],["بروم","برم"],["برویم","بریم"],["نرویم","نریم"],["بروی","بری"],["برود","بره"],["بیایم","بیام"],["بیایی","بیای"],["بیاید","بیاد"],["نیایی","نیای"],["نیامد","نیومد"],["آمدم","اومدم"],["آمدی","اومدی"],["آمدند","اومدن"],["آمد","اومد"],["آنها","اونا"],["آنجا","اونجا"],["می‌دانستم","میدونستم"],["می‌دانم","میدونم"],["می‌توانستم","میتونستم"],["نتوانستم","نتونستم"],["بمانم","بمونم"],["بخوانم","بخونم"],["بتوانی","بتونی"],["بخواهی","بخوای"],["بنشینیم","بشینیم"],["می‌کند","میکنه"],["می‌شود","میشه"],["خانه","خونه"],["نان","نون"],["اگر","اگه"],["یک","یه"],["خودمان","خودمون"],["خودشان","خودشون"],["دیگر","دیگه"],["هستند","هستن"],["هستید","هستین"],["بودند","بودن"],["ارزان","ارزون"],["گران","گرون"],["باران","بارون"],["آسان","آسون"],[" را"," رو"],["است","ه"]];
// pronunciation of words the general rules get wrong
CFG.pron={"هستید":"hastid","هستند":"hastand","نیامد":"nayāmad","نیامده":"nayāmade","برویم":"beravim","نرویم":"naravim","نروید":"naravid","بنشینید":"beneshinid","بروی":"beravi","بروم":"beravam","برود":"beravad","بیاید":"biyāyad","بیایم":"biyāyam","نیایی":"nayāyi","نیایم":"nayāyam","می‌خواند":"mikhānad","می‌گوید":"miguyad","استراحت":"esterāhat","نباید":"nabāyad","مجبور":"majbur","مثل":"mesl-e","نخورده‌ام":"nakhorde-am","خنداند":"khandānd","خنداندند":"khandāndand","خنداندم":"khandāndam","مرا":"marā","هرچه":"harche","انگار":"engār","بلکه":"balke","خودت":"khodat"};
