// ===================== this app teaches Persian; look: Isfahan tilework =====================
const CFG={code:"fa",name:"Persian",full:"Persian (Farsi)",own:"فارسی",dir:"rtl",key:"kashi-lite-v1",gist:"kashi-lite",say:"Kāshi",speech:"fa-IR",az:"fa-IR-DilaraNeural",seed:true,words:5,
 num:x=>x.replace(/\d/g,d=>"۰۱۲۳۴۵۶۷۸۹"[d]),ui:null,
 // the layout of a phone keyboard (Samsung/Android Persian), left to right; the small letter comes by holding the key or with shift
 keys:[["ص","ث","ق","ف","ع","ه","خ","ح","ج","چ"],["ش","س","ی","ب","ل","ا","ت","ن","م","پ"],["SH","ط","ز","ر","د","و","ک","گ","BK"],["PS","SP","ZW","GO"]],
 kl:{BK:"پاک کردن",ZW:"نیم‌فاصله",SP:"فاصله",GO:"بررسی",PS:"رد کن",SH:"حرف دوم"},hold:{"ص":"ض","ع":"غ","ی":"ئ","ا":"آ","ط":"ظ","ز":"ژ","د":"ذ"},
 cmd:{again:"تکرار",stop:"بس",next:"بعدی"},digits:["صفر","یک","دو","سه","چهار","پنج","شش","هفت","هشت","نه","ده","یازده","دوازده"]};
// 20-second lessons: English, with |Persian| in between
CFG.les={
ezafe:"To say red car, Persian puts the car first and links it with a short e. |ماشین قرمز| Big house: |خانه بزرگ| The e is spoken, but not written.",
demo:"This is |این| and that is |آن| They go before the noun, as in English. This book: |این کتاب| That house: |آن خانه|",
plural:"For more than one, add ha. Book: |کتاب| Books: |کتاب‌ها| It works for almost every noun. Children: |بچه‌ها|",
poss:"My, your and his are endings. Book: |کتاب| My book: |کتابم| Your book: |کتابت| His or her book: |کتابش|",
be:"To be is a short ending. I am tired: |خسته‌ام| You are tired: |خسته‌ای| He is tired: |خسته است| Listen for am, i, and ast.",
pres:"The present starts with mi, and the ending tells you who. I go: |می‌روم| You go: |می‌روی| We go: |می‌رویم|",
neg:"To say not, put na or ne in front of the verb. I go: |می‌روم| I don't go: |نمی‌روم| It is not: |نیست|",
ra:"A definite object takes ra after it. I see the book: |کتاب را می‌بینم| I eat the bread: |نان را می‌خورم|",
prep:"Place words come before the noun. Under the table: |زیر میز| On the table: |روی میز| With a friend: |با دوست|",
ques:"Question words. Where: |کجا| What: |چه| Who: |کی| Why: |چرا| Where is the book? |کتاب کجاست؟|",
num:"After a number the noun stays singular. Three books: |سه کتاب| In speech you often hear ta. |سه تا کتاب|",
to:"To go to a place, use be before it. I go to school: |به مدرسه می‌روم| I go home: |به خانه می‌روم|",
past:"For the past, drop mi and use the past stem. I went: |رفتم| You went: |رفتی| He went has no ending at all: |رفت|",
prog:"Doing it right now adds a form of have. I am eating: |دارم می‌خورم| She is going: |دارد می‌رود|",
fut:"The formal future uses khah plus the short past. I will go: |خواهم رفت| In speech, people simply use the present.",
imp:"Commands start with be or bo. Go: |برو| Eat: |بخور| Don't go: |نرو| To be polite, add id. |بروید|",
comp:"More is tar. Big: |بزرگ| Bigger: |بزرگ‌تر| Most is tarin, before the noun. The biggest city: |بزرگ‌ترین شهر|",
pastprog:"Was doing, or used to do: put mi before the past. I was going: |می‌رفتم| We were eating: |می‌خوردیم|",
perf:"Have done: past stem plus e, then a short ending. I have gone: |رفته‌ام| You have seen: |دیده‌ای|",
subj:"After want, can and must, the verb starts with be. I want to go: |می‌خواهم بروم| I must eat: |باید بخورم|",
pluperf:"Had done uses bud. I had gone: |رفته بودم| They had seen: |دیده بودند|",
pastsubj:"May have done uses bash. He may have gone: |شاید رفته باشد| I may have seen: |شاید دیده باشم|",
passive:"Was done uses shod. The bread was eaten: |نان خورده شد| The letter was written: |نامه نوشته شد|"};
