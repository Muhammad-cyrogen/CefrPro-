import type {
  ExamLevel,
  ExamSkill,
  ExamType,
  TestQuestion,
} from "@/types";

interface FallbackTemplate {
  topic: string;
  skill: ExamSkill;
  passage: string;
  questions: TestQuestion[];
}

const READING_TEMPLATES: FallbackTemplate[] = [
  {
    topic: "Technology",
    skill: "Reading",
    passage: `The Quiet Revolution of Edge Artificial Intelligence

For more than a decade, the dominant architecture of artificial intelligence relied on vast centralized data centers. Whenever a user spoke to a voice assistant or uploaded an image for classification, raw data traveled across fiber-optic cables to distant cloud servers, where massive neural networks calculated a response and sent it back. While cloud computing enabled breakthroughs in translation and medical imaging, it also introduced two stubborn limitations: network latency and growing concern over personal privacy.

In recent years, engineers have accelerated the shift toward "edge AI"—running compact, highly optimized models directly on smartphones, medical wearables, and industrial sensors. By processing information locally on the device itself, edge systems can make split-second decisions even when an internet connection is weak or completely unavailable. For instance, an autonomous agricultural drone inspecting crops in a remote valley cannot afford a two-second round-trip delay to a remote server before avoiding an obstacle.

Equally transformative is the impact on data privacy. Because sensitive biometric recordings—such as continuous heart-rate monitoring or bedside sleep audio—never leave the user's device, the risk of large-scale server breaches drops dramatically. Hospitals piloting on-device diagnostic tools report significantly higher patient consent rates once individuals learn that their medical scans remain locally encrypted rather than stored on third-party clouds.

Achieving high accuracy on small chips, however, requires aggressive engineering compromises. Developers rely on techniques such as quantization, which reduces the mathematical precision of model weights so they occupy a fraction of the original memory, and knowledge distillation, where a compact "student" network learns to mimic a much larger "teacher" model. Critics point out that these compressed systems still struggle with rare edge cases and nuanced reasoning compared to flagship cloud models.

Consequently, most hardware architects predict a hybrid future rather than an all-or-nothing replacement. Routine filtering, instant safety alerts, and personal data processing will remain firmly on local devices, while complex multi-step synthesis and long-term model training will continue to draw on centralized supercomputers. The result is an invisible layer of intelligence that balances speed, energy efficiency, and user trust.`,
    questions: [
      {
        id: 1,
        type: "mcq",
        prompt:
          "According to the first paragraph, what were the two main drawbacks of relying solely on cloud-based AI?",
        options: [
          "High hardware manufacturing costs and short battery life",
          "Network latency and rising worries about personal privacy",
          "Lack of fiber-optic cables and limited medical data",
          "Slow software updates and complex user interfaces",
        ],
        correct_option_index: 1,
        correct_answer_text:
          "Network latency and rising worries about personal privacy",
        evidence_quote:
          "it also introduced two stubborn limitations: network latency and growing concern over personal privacy.",
        explanation_en:
          "The passage explicitly identifies 'network latency and growing concern over personal privacy' as the two stubborn limitations of cloud computing.",
        explanation_uz:
          "Matnning birinchi xatboshisida bulutli hisoblashning ikkita asosiy cheklovi sifatida 'tarmoq kechikishi (network latency) va shaxsiy maxfiylik bo‘yicha xavotirlar' aniq ko‘rsatilgan.",
      },
      {
        id: 2,
        type: "tfng",
        prompt:
          "Edge AI devices require a constant high-speed internet connection to process local sensor data.",
        options: ["True", "False", "Not Given"],
        correct_option_index: 1,
        correct_answer_text: "False",
        evidence_quote:
          "By processing information locally on the device itself, edge systems can make split-second decisions even when an internet connection is weak or completely unavailable.",
        explanation_en:
          "This is False because edge systems can operate even when the internet connection is weak or completely unavailable.",
        explanation_uz:
          "Bu bayonot 'False' (Noto‘g‘ri), chunki edge tizimlar internet aloqasi zaif yoki umuman yo‘q bo‘lganda ham qurilmaning o‘zida tezkor qaror qabul qila oladi.",
      },
      {
        id: 3,
        type: "mcq",
        prompt:
          "Why does the author mention an autonomous agricultural drone in the second paragraph?",
        options: [
          "To prove that cloud servers are cheaper for farmers",
          "To illustrate a situation where server delay is unacceptable",
          "To show that drones collect more biometric data than phones",
          "To argue that rural valleys have better fiber-optic coverage",
        ],
        correct_option_index: 1,
        correct_answer_text:
          "To illustrate a situation where server delay is unacceptable",
        evidence_quote:
          "For instance, an autonomous agricultural drone inspecting crops in a remote valley cannot afford a two-second round-trip delay to a remote server before avoiding an obstacle.",
        explanation_en:
          "The drone example demonstrates why real-time local processing is vital when even a two-second server round-trip could cause a collision.",
        explanation_uz:
          "Qishloq xo‘jaligi droni misoli to‘siqdan qochishda 2 soniyalik server kechikishiga ham yo‘l qo‘yib bo‘lmasligini ko‘rsatish uchun keltirilgan.",
      },
      {
        id: 4,
        type: "tfng",
        prompt:
          "Patients are generally more willing to participate in hospital trials when their scans stay encrypted on local devices.",
        options: ["True", "False", "Not Given"],
        correct_option_index: 0,
        correct_answer_text: "True",
        evidence_quote:
          "Hospitals piloting on-device diagnostic tools report significantly higher patient consent rates once individuals learn that their medical scans remain locally encrypted rather than stored on third-party clouds.",
        explanation_en:
          "True. The passage confirms that hospitals observed significantly higher patient consent rates when scans remained locally encrypted.",
        explanation_uz:
          "To‘g‘ri (True). Matnda bemorlar tibbiy skanerlar uchinchi tomon bulutida emas, mahalliy qurilmada shifrlangan holda qolishini bilgach, rozilik darajasi sezilarli oshgani aytilgan.",
      },
      {
        id: 5,
        type: "gap_fill",
        prompt:
          "Complete the sentence with ONE WORD from the passage: The technique called ________ lowers the mathematical precision of model weights to save memory.",
        options: [],
        correct_option_index: 0,
        correct_answer_text: "quantization",
        accepted_answers: ["quantization", "Quantization"],
        evidence_quote:
          "Developers rely on techniques such as quantization, which reduces the mathematical precision of model weights so they occupy a fraction of the original memory",
        explanation_en:
          "The fourth paragraph directly names 'quantization' as the technique that reduces mathematical precision to save memory.",
        explanation_uz:
          "To‘rtinchi xatboshida xotirani tejash uchun model vaznlarining matematik aniqligini kamaytiruvchi usul 'quantization' deb aniq nomlangan.",
      },
      {
        id: 6,
        type: "mcq",
        prompt:
          "In knowledge distillation, what is the role of the 'student' network?",
        options: [
          "To replace the hardware chip inside smartphones",
          "To imitate the behavior of a significantly larger teacher model",
          "To encrypt biometric recordings before uploading them",
          "To measure the internet latency in remote areas",
        ],
        correct_option_index: 1,
        correct_answer_text:
          "To imitate the behavior of a significantly larger teacher model",
        evidence_quote:
          "and knowledge distillation, where a compact \"student\" network learns to mimic a much larger \"teacher\" model.",
        explanation_en:
          "Knowledge distillation trains a smaller 'student' network to mimic the outputs of a larger 'teacher' model.",
        explanation_uz:
          "'Knowledge distillation' jarayonida ixcham 'student' tarmog‘i ancha katta 'teacher' modelini taqlid qilishni (mimic) o‘rganadi.",
      },
      {
        id: 7,
        type: "tfng",
        prompt:
          "Compressed edge models currently outperform flagship cloud models on complex, nuanced reasoning tasks.",
        options: ["True", "False", "Not Given"],
        correct_option_index: 1,
        correct_answer_text: "False",
        evidence_quote:
          "Critics point out that these compressed systems still struggle with rare edge cases and nuanced reasoning compared to flagship cloud models.",
        explanation_en:
          "False. Critics highlight that compressed models still struggle with rare edge cases and nuanced reasoning compared to flagship cloud models.",
        explanation_uz:
          "Noto‘g‘ri (False). Tanqidchilar siqilgan modellar hali ham murakkab mantiqiy fikrlash va noyob holatlarda yirik bulutli modellardan ortda qolishini ta’kidlaydi.",
      },
      {
        id: 8,
        type: "tfng",
        prompt:
          "Most European governments have already banned cloud-based medical diagnostics.",
        options: ["True", "False", "Not Given"],
        correct_option_index: 2,
        correct_answer_text: "Not Given",
        evidence_quote:
          "Hospitals piloting on-device diagnostic tools report significantly higher patient consent rates",
        explanation_en:
          "Not Given. The passage mentions hospital pilots and patient consent, but never discusses European government bans.",
        explanation_uz:
          "Berilmagan (Not Given). Matnda Yevropa hukumatlarining taqiqlari haqida umuman ma’lumot yo‘q.",
      },
      {
        id: 9,
        type: "gap_fill",
        prompt:
          "Complete the sentence with ONE WORD from the passage: Hardware architects expect a ________ model combining local devices and centralized supercomputers.",
        options: [],
        correct_option_index: 0,
        correct_answer_text: "hybrid",
        accepted_answers: ["hybrid", "Hybrid"],
        evidence_quote:
          "Consequently, most hardware architects predict a hybrid future rather than an all-or-nothing replacement.",
        explanation_en:
          "The final paragraph states that architects predict a 'hybrid' future combining both local edge devices and centralized supercomputers.",
        explanation_uz:
          "Oxirgi xatboshida arxitektorlar to‘liq almashtirish emas, balki 'hybrid' (gibrid) kelajakni bashorat qilishi yozilgan.",
      },
      {
        id: 10,
        type: "mcq",
        prompt:
          "What is the best overall summary of the final paragraph?",
        options: [
          "Cloud data centers will become completely obsolete within five years.",
          "Local devices and cloud supercomputers will complement each other for different tasks.",
          "Energy efficiency is the only factor preventing edge AI adoption.",
          "Users no longer trust hospitals with encrypted medical records.",
        ],
        correct_option_index: 1,
        correct_answer_text:
          "Local devices and cloud supercomputers will complement each other for different tasks.",
        evidence_quote:
          "Routine filtering, instant safety alerts, and personal data processing will remain firmly on local devices, while complex multi-step synthesis and long-term model training will continue to draw on centralized supercomputers.",
        explanation_en:
          "The final paragraph explains how local devices handle routine/private/instant tasks while cloud supercomputers handle heavy synthesis and training.",
        explanation_uz:
          "Oxirgi xatboshida mahalliy qurilmalar tezkor va shaxsiy vazifalarni, bulutli superkompyuterlar esa murakkab sintez va o‘qitishni bajarishi — ya’ni bir-birini to‘ldirishi tushuntirilgan.",
      },
    ],
  },
  {
    topic: "Environment",
    skill: "Reading",
    passage: `Urban Sponge Cities: Redesigning Concrete Against Floods

Throughout the twentieth century, urban planners treated rainwater as a nuisance to be expelled as rapidly as possible. Cities covered floodplains with impermeable asphalt, straightened winding rivers into concrete channels, and buried underground networks of storm drains. Yet as extreme downpours have intensified in recent decades, this "grey infrastructure" has repeatedly buckled under the sheer volume of sudden runoff, leaving subways submerged and neighborhoods cut off.

In response, landscape architect Kongjian Yu pioneered the concept of the "sponge city"—an urban model designed to absorb, filter, and store rainwater where it falls rather than rushing it into overwhelmed pipes. Instead of pouring more concrete embankments, sponge cities weave permeable pavements, sunken bioswales, restored wetlands, and rooftop gardens directly into dense metropolitan districts.

The hydrological benefits are striking. When a heavy storm hits a sponge district, porous sidewalks allow rainfall to percolate naturally into underlying gravel beds, recharging depleted aquifers instead of flooding streets. Restored urban wetlands act like giant biological reservoirs, slowing peak water surges while native reeds filter out heavy metals and motor oil washed from roadways.

Beyond flood control, these green corridors significantly cool overheated cities. Dark asphalt absorbs solar radiation and releases it long after sunset, creating the "urban heat island" effect. By contrast, shaded canals and vegetated parks lower neighborhood temperatures by up to three degrees Celsius during summer heatwaves, reducing electricity demand for air conditioning.

Skeptics caution that sponge design is not a magic shield against catastrophic once-in-a-century cyclones, where total rainfall exceeds soil absorption capacity. Retrofitting historic city centers can also be expensive and politically delicate when parking spaces must be converted into rain gardens. Nevertheless, municipalities from Wuhan to Copenhagen have demonstrated that combining natural water absorption with targeted underground storage dramatically cuts flood damage while turning barren concrete zones into livable public parks.`,
    questions: [
      {
        id: 1,
        type: "mcq",
        prompt:
          "How did twentieth-century urban planners primarily view rainwater?",
        options: [
          "As a vital resource to recharge urban aquifers",
          "As an inconvenience to be removed as quickly as possible",
          "As a natural method for cooling asphalt streets",
          "As a source of hydroelectric power for subways",
        ],
        correct_option_index: 1,
        correct_answer_text:
          "As an inconvenience to be removed as quickly as possible",
        evidence_quote:
          "Throughout the twentieth century, urban planners treated rainwater as a nuisance to be expelled as rapidly as possible.",
        explanation_en:
          "The opening sentence states planners treated rainwater as 'a nuisance to be expelled as rapidly as possible'.",
        explanation_uz:
          "Birinchi gapda XX asr shaharsozlik mutaxassislari yomg‘ir suvini iloji boricha tezroq chiqarib tashlanishi kerak bo‘lgan noqulaylik (nuisance) deb bilgani aytilgan.",
      },
      {
        id: 2,
        type: "gap_fill",
        prompt:
          "Complete with ONE WORD from the passage: Traditional concrete pipes and storm drains are referred to as ________ infrastructure.",
        options: [],
        correct_option_index: 0,
        correct_answer_text: "grey",
        accepted_answers: ["grey", "gray"],
        evidence_quote:
          'Yet as extreme downpours have intensified in recent decades, this "grey infrastructure" has repeatedly buckled under the sheer volume of sudden runoff',
        explanation_en:
          "The passage specifically puts 'grey infrastructure' in quotation marks to describe traditional concrete drains and channels.",
        explanation_uz:
          "Matnda an’anaviy beton drenaj va kanallar 'grey infrastructure' (kulrang infratuzilma) deb atalgan.",
      },
      {
        id: 3,
        type: "tfng",
        prompt:
          "Sponge cities rely primarily on building taller concrete floodwalls along rivers.",
        options: ["True", "False", "Not Given"],
        correct_option_index: 1,
        correct_answer_text: "False",
        evidence_quote:
          "Instead of pouring more concrete embankments, sponge cities weave permeable pavements, sunken bioswales, restored wetlands, and rooftop gardens directly into dense metropolitan districts.",
        explanation_en:
          "False. Sponge cities specifically avoid pouring more concrete embankments and instead use permeable surfaces and wetlands.",
        explanation_uz:
          "Noto‘g‘ri (False). 'Sponge city' ko‘proq beton to‘g‘on qurish o‘rniga suv o‘tkazuvchi yo‘laklar, botqoqliklar va yashil hududlardan foydalanadi.",
      },
      {
        id: 4,
        type: "mcq",
        prompt:
          "What additional role do native reeds play inside restored urban wetlands?",
        options: [
          "They block sunlight from reaching underground gravel beds.",
          "They remove pollutants like heavy metals and motor oil from runoff.",
          "They accelerate water flow toward underground storm pipes.",
          "They prevent mosquitoes from breeding near residential blocks.",
        ],
        correct_option_index: 1,
        correct_answer_text:
          "They remove pollutants like heavy metals and motor oil from runoff.",
        evidence_quote:
          "while native reeds filter out heavy metals and motor oil washed from roadways.",
        explanation_en:
          "The third paragraph states that native reeds filter out heavy metals and motor oil washed from roadways.",
        explanation_uz:
          "Uchinchi xatboshida mahalliy qamishlar (native reeds) yo‘llardan yuvilib kelgan og‘ir metallar va motor moyini filtrlashi ko‘rsatilgan.",
      },
      {
        id: 5,
        type: "tfng",
        prompt:
          "Green corridors and shaded canals can lower summer temperatures in surrounding neighborhoods.",
        options: ["True", "False", "Not Given"],
        correct_option_index: 0,
        correct_answer_text: "True",
        evidence_quote:
          "By contrast, shaded canals and vegetated parks lower neighborhood temperatures by up to three degrees Celsius during summer heatwaves",
        explanation_en:
          "True. Vegetated parks and shaded canals can reduce neighborhood temperatures by up to three degrees Celsius.",
        explanation_uz:
          "To‘g‘ri (True). Soyali kanallar va yashil bog‘lar yozgi issiqda mahalla haroratini 3 darajagacha pasaytirishi mumkin.",
      },
      {
        id: 6,
        type: "mcq",
        prompt:
          "Why does cooling urban neighborhoods help cut electricity consumption?",
        options: [
          "Solar panels operate more efficiently on wet asphalt.",
          "Residents need less air conditioning during heatwaves.",
          "Streetlights remain off longer near parks.",
          "Water pumps require less power to drain bioswales.",
        ],
        correct_option_index: 1,
        correct_answer_text:
          "Residents need less air conditioning during heatwaves.",
        evidence_quote:
          "lower neighborhood temperatures by up to three degrees Celsius during summer heatwaves, reducing electricity demand for air conditioning.",
        explanation_en:
          "Lower neighborhood temperatures directly reduce electricity demand for air conditioning.",
        explanation_uz:
          "Harorat pasayishi natijasida konditsionerlar uchun elektr energiyasi talabi kamayadi.",
      },
      {
        id: 7,
        type: "tfng",
        prompt:
          "Sponge cities can completely prevent flooding even during rare once-in-a-century cyclones.",
        options: ["True", "False", "Not Given"],
        correct_option_index: 1,
        correct_answer_text: "False",
        evidence_quote:
          "Skeptics caution that sponge design is not a magic shield against catastrophic once-in-a-century cyclones, where total rainfall exceeds soil absorption capacity.",
        explanation_en:
          "False. The passage warns that sponge design is not a magic shield against catastrophic cyclones where rainfall exceeds absorption capacity.",
        explanation_uz:
          "Noto‘g‘ri (False). Matnda yuz yilda bir keladigan halokatli siklonlarda tuproqning singdirish quvvati yetmasligi ta’kidlangan.",
      },
      {
        id: 8,
        type: "mcq",
        prompt:
          "Why can retrofitting historic city centers be politically sensitive?",
        options: [
          "Historic buildings collapse when soil gets damp.",
          "Parking areas often have to be transformed into rain gardens.",
          "Citizens prefer underground tunnels to public parks.",
          "Native reeds are banned in European cities.",
        ],
        correct_option_index: 1,
        correct_answer_text:
          "Parking areas often have to be transformed into rain gardens.",
        evidence_quote:
          "Retrofitting historic city centers can also be expensive and politically delicate when parking spaces must be converted into rain gardens.",
        explanation_en:
          "Converting parking spaces into rain gardens makes retrofitting politically delicate.",
        explanation_uz:
          "Tarixiy markazlarda avtomobil to‘xtash joylarini yomg‘ir bog‘lariga aylantirish siyosiy jihatdan nozik masala bo‘lishi aytilgan.",
      },
      {
        id: 9,
        type: "tfng",
        prompt:
          "Copenhagen spent more money on sponge infrastructure than Wuhan.",
        options: ["True", "False", "Not Given"],
        correct_option_index: 2,
        correct_answer_text: "Not Given",
        evidence_quote:
          "Nevertheless, municipalities from Wuhan to Copenhagen have demonstrated that combining natural water absorption with targeted underground storage dramatically cuts flood damage",
        explanation_en:
          "Not Given. Both cities are mentioned as positive examples, but their budgets are never compared.",
        explanation_uz:
          "Berilmagan (Not Given). Ikkala shahar misol sifatida keltirilgan, ammo ularning xarajatlari solishtirilmagan.",
      },
      {
        id: 10,
        type: "gap_fill",
        prompt:
          "Complete with ONE WORD from the passage: Porous sidewalks let rainwater sink into gravel beds and recharge depleted ________.",
        options: [],
        correct_option_index: 0,
        correct_answer_text: "aquifers",
        accepted_answers: ["aquifers", "Aquifers"],
        evidence_quote:
          "porous sidewalks allow rainfall to percolate naturally into underlying gravel beds, recharging depleted aquifers instead of flooding streets.",
        explanation_en:
          "The third paragraph directly states that percolating rainwater recharges depleted 'aquifers'.",
        explanation_uz:
          "Uchinchi xatboshida suv o‘tkazuvchi yo‘laklar yerosti suvlari qatlamlarini ('aquifers') to‘ldirishi yozilgan.",
      },
    ],
  },
];

const LISTENING_TEMPLATE: FallbackTemplate = {
  topic: "Education & Research",
  skill: "Listening",
  passage: `[Audio Transcript — University Orientation Podcast: Smart Study Lab]

Host (Dr. Sarah Lin): Welcome back to Campus Insights. Today I am joined by Marcus Reed, coordinator of the new Digital Learning Hub at Northbridge Library. Marcus, students keep asking how the hub differs from the traditional silent reading rooms.

Marcus Reed: Thanks, Sarah. The biggest shift is that we designed the hub around active recall and collaborative exam preparation. The third floor remains strictly silent for solo reading, while the new second-floor hub includes soundproof audio booths for language listening practice and six small group pods that students can reserve online for up to two hours at a time.

Host (Dr. Sarah Lin): And is there any extra fee to use the audio booths or borrow noise-canceling headphones?

Marcus Reed: Not at all—every enrolled student can access the booths free of charge using their student ID card. The only deposit applies if you check out a portable recording kit overnight; that requires a refundable twenty-dollar hold on your library account.

Host (Dr. Sarah Lin): Speaking of exam preparation, your team recently ran a study comparing passive re-reading with timed mock testing. What stood out?

Marcus Reed: The results surprised even our tutors. Students who spent forty percent of their study time completing timed practice tests and reviewing their mistakes scored nearly eighteen percent higher on final comprehension exams than peers who spent the exact same hours highlighting textbooks. Immediate feedback on why an answer was wrong made the single biggest difference.

Host (Dr. Sarah Lin): That aligns with cognitive science. Before we wrap up, when are the hub's extended exam-week hours?

Marcus Reed: During regular term weeks we open at eight in the morning and close at ten at night. Starting next Monday for the exam period, we will remain open until midnight every day except Sunday, when we close at nine for system maintenance.`,
  questions: [
    {
      id: 1,
      type: "mcq",
      prompt: "Where is the strictly silent area for solo reading located?",
      options: [
        "On the ground floor",
        "On the second floor",
        "On the third floor",
        "In the basement booths",
      ],
      correct_option_index: 2,
      correct_answer_text: "On the third floor",
      evidence_quote:
        "The third floor remains strictly silent for solo reading, while the new second-floor hub includes soundproof audio booths",
      explanation_en:
        "Marcus clearly states that the third floor remains strictly silent for solo reading.",
      explanation_uz:
        "Markus uchinchi qavat yakka o‘qish uchun qat’iy jimjitlik hududi bo‘lib qolishini aytadi.",
    },
    {
      id: 2,
      type: "gap_fill",
      prompt:
        "Students can book the small group pods online for a maximum of ________ hours at a time.",
      options: [],
      correct_option_index: 0,
      correct_answer_text: "two",
      accepted_answers: ["two", "2"],
      evidence_quote:
        "and six small group pods that students can reserve online for up to two hours at a time.",
      explanation_en:
        "Group pods can be reserved online for up to two hours at a time.",
      explanation_uz:
        "Kichik guruh xonalarini onlayn tarzda bir safarda ko‘pi bilan ikki (two / 2) soatga band qilish mumkin.",
    },
    {
      id: 3,
      type: "tfng",
      prompt:
        "Students must pay an extra fee to use the soundproof audio booths.",
      options: ["True", "False", "Not Given"],
      correct_option_index: 1,
      correct_answer_text: "False",
      evidence_quote:
        "Not at all—every enrolled student can access the booths free of charge using their student ID card.",
      explanation_en:
        "False. Every enrolled student can use the booths free of charge with their student ID card.",
      explanation_uz:
        "Noto‘g‘ri (False). Ro‘yxatdan o‘tgan barcha talabalar ID karta orqali audio kabinalardan bepul foydalana oladi.",
    },
    {
      id: 4,
      type: "mcq",
      prompt: "When is a refundable twenty-dollar hold required?",
      options: [
        "When borrowing noise-canceling headphones",
        "When booking a group pod on weekends",
        "When checking out a portable recording kit overnight",
        "When printing mock exam papers",
      ],
      correct_option_index: 2,
      correct_answer_text:
        "When checking out a portable recording kit overnight",
      evidence_quote:
        "The only deposit applies if you check out a portable recording kit overnight; that requires a refundable twenty-dollar hold on your library account.",
      explanation_en:
        "Only overnight checkout of a portable recording kit requires the refundable $20 hold.",
      explanation_uz:
        "Qaytariladigan 20 dollarlik depozit faqat ko‘chma yozish to‘plamini (portable recording kit) tunga olib ketilganda talab qilinadi.",
    },
    {
      id: 5,
      type: "mcq",
      prompt:
        "In the team's study, how much higher did students using timed mock tests score?",
      options: [
        "Nearly eight percent higher",
        "Nearly eighteen percent higher",
        "Exactly forty percent higher",
        "Over fifty percent higher",
      ],
      correct_option_index: 1,
      correct_answer_text: "Nearly eighteen percent higher",
      evidence_quote:
        "scored nearly eighteen percent higher on final comprehension exams than peers who spent the exact same hours highlighting textbooks.",
      explanation_en:
        "Students who used timed practice tests and mistake review scored nearly 18% higher.",
      explanation_uz:
        "Vaqtli mashq testlarini ishlab xatolarini tahlil qilgan talabalar yakuniy imtihonda deyarli 18 foiz yuqori ball olgan.",
    },
    {
      id: 6,
      type: "mcq",
      prompt:
        "According to Marcus, what factor made the single biggest difference in student scores?",
      options: [
        "Studying late at night",
        "Using color-coded textbook markers",
        "Immediate feedback explaining why an answer was wrong",
        "Listening to podcasts while commuting",
      ],
      correct_option_index: 2,
      correct_answer_text:
        "Immediate feedback explaining why an answer was wrong",
      evidence_quote:
        "Immediate feedback on why an answer was wrong made the single biggest difference.",
      explanation_en:
        "Marcus directly notes that immediate feedback on why an answer was wrong had the largest impact.",
      explanation_uz:
        "Markus javob nima uchun xato bo‘lgani haqidagi tezkor tushuntirish eng katta ta’sir ko‘rsatganini ta’kidlaydi.",
    },
    {
      id: 7,
      type: "gap_fill",
      prompt:
        "During regular term weeks, the Digital Learning Hub closes at ________ at night.",
      options: [],
      correct_option_index: 0,
      correct_answer_text: "ten",
      accepted_answers: ["ten", "10", "10 pm", "10:00"],
      evidence_quote:
        "During regular term weeks we open at eight in the morning and close at ten at night.",
      explanation_en:
        "In regular term weeks, closing time is ten at night (10 PM).",
      explanation_uz:
        "Oddiy o‘quv haftalarida markaz kechqurun soat o‘nda (ten / 10) yopiladi.",
    },
    {
      id: 8,
      type: "tfng",
      prompt:
        "During exam week, the hub stays open until midnight on Sunday as well.",
      options: ["True", "False", "Not Given"],
      correct_option_index: 1,
      correct_answer_text: "False",
      evidence_quote:
        "we will remain open until midnight every day except Sunday, when we close at nine for system maintenance.",
      explanation_en:
        "False. On Sunday it closes early at nine for system maintenance.",
      explanation_uz:
        "Noto‘g‘ri (False). Yakshanba kuni tizim texnik xizmati sabab soat to‘qqizda yopiladi.",
    },
    {
      id: 9,
      type: "tfng",
      prompt:
        "Northbridge Library plans to build a fourth floor next academic year.",
      options: ["True", "False", "Not Given"],
      correct_option_index: 2,
      correct_answer_text: "Not Given",
      evidence_quote:
        "The third floor remains strictly silent for solo reading",
      explanation_en:
        "Not Given. No construction plans for a fourth floor are mentioned in the conversation.",
      explanation_uz:
        "Berilmagan (Not Given). To‘rtinchi qavat qurilishi haqida suhbatda hech narsa aytilmagan.",
    },
    {
      id: 10,
      type: "mcq",
      prompt: "Why does the hub close earlier on Sundays during exam week?",
      options: [
        "Because staff attend training workshops",
        "Because student attendance is low",
        "For system maintenance",
        "To host live podcast recordings",
      ],
      correct_option_index: 2,
      correct_answer_text: "For system maintenance",
      evidence_quote:
        "except Sunday, when we close at nine for system maintenance.",
      explanation_en:
        "Marcus states they close at nine on Sunday for system maintenance.",
      explanation_uz:
        "Yakshanba kuni soat 9 da yopilishining sababi — tizimga texnik xizmat ko‘rsatish (system maintenance).",
    },
  ],
};

const GRAMMAR_TEMPLATE: FallbackTemplate = {
  topic: "Academic Grammar & Vocabulary",
  skill: "Grammar",
  passage: `Grammar & Lexis Context Reference (CEFR / IELTS Academic)

Rule 1 — Inversion after Negative Adverbials: When a sentence begins with a restrictive or negative adverbial such as "Rarely", "Not only", or "Hardly", the subject and auxiliary verb must invert (e.g., "Not only did the research confirm the hypothesis, but it also revealed new variables.").

Rule 2 — Mixed Conditionals: To connect a past unreal condition with a present result, combine the third conditional if-clause (Past Perfect) with a second conditional main clause ("would + base verb"): "If she had accepted the scholarship in 2021, she would be living in London today."

Rule 3 — Academic Collocations & Prepositions: High-scoring exam writing relies on natural collocations such as "mitigate the impact", "attribute success to", "comply with regulations", and "be prone to errors".

Rule 4 — Subjunctive & Formal Reporting: Verbs of recommendation (recommend, insist, suggest) are followed in formal academic English by "that + subject + bare infinitive": "The committee recommended that every applicant submit an original portfolio."

Rule 5 — Participle Clauses: A past participle clause replaces a passive relative clause concisely: "Published in 1998, the report reshaped global climate policy."`,
  questions: [
    {
      id: 1,
      type: "mcq",
      prompt:
        "Not only ________ the deadline, but the engineering team also reduced production costs by 12%.",
      options: [
        "they met",
        "did they meet",
        "they did meet",
        "have met they",
      ],
      correct_option_index: 1,
      correct_answer_text: "did they meet",
      evidence_quote:
        'When a sentence begins with a restrictive or negative adverbial such as "Rarely", "Not only", or "Hardly", the subject and auxiliary verb must invert',
      explanation_en:
        "After 'Not only' at the beginning of a sentence, subject-auxiliary inversion is mandatory: 'did they meet'.",
      explanation_uz:
        "Gap 'Not only' bilan boshlanganda inversiya (yordamchi fe’l + ega tartibi) majburiy bo‘ladi: 'did they meet'.",
    },
    {
      id: 2,
      type: "mcq",
      prompt:
        "If Dr. Karimov had patented his battery design ten years ago, his laboratory ________ financially independent today.",
      options: ["would have been", "will be", "would be", "is being"],
      correct_option_index: 2,
      correct_answer_text: "would be",
      evidence_quote:
        'To connect a past unreal condition with a present result, combine the third conditional if-clause (Past Perfect) with a second conditional main clause ("would + base verb")',
      explanation_en:
        "Because 'today' signals a present result of a past unreal condition, a mixed conditional ('would be') is required.",
      explanation_uz:
        "'Today' so‘zi o‘tmishdagi shartning bugungi natijasini ko‘rsatgani uchun Mixed Conditional ('would be') ishlatiladi.",
    },
    {
      id: 3,
      type: "mcq",
      prompt:
        "All pharmaceutical suppliers are legally required to ________ international safety regulations.",
      options: ["comply with", "comply to", "comply at", "comply over"],
      correct_option_index: 0,
      correct_answer_text: "comply with",
      evidence_quote:
        'natural collocations such as "mitigate the impact", "attribute success to", "comply with regulations"',
      explanation_en:
        "The verb 'comply' always collocates with the preposition 'with' ('comply with regulations').",
      explanation_uz:
        "'Comply' fe’li ingliz tilida har doim 'with' predlogi bilan keladi ('comply with regulations' — qoidalarga rioya qilmoq).",
    },
    {
      id: 4,
      type: "mcq",
      prompt:
        "The ethics board insisted that the researcher ________ the raw data before publication.",
      options: ["verifies", "verify", "verified", "verifying"],
      correct_option_index: 1,
      correct_answer_text: "verify",
      evidence_quote:
        'Verbs of recommendation (recommend, insist, suggest) are followed in formal academic English by "that + subject + bare infinitive"',
      explanation_en:
        "The formal mandative subjunctive after 'insisted that' uses the bare infinitive ('verify') regardless of the singular subject.",
      explanation_uz:
        "'Insisted that' dan keyin rasmiy akademik ingliz tilida Subjunctive (fe’lning -s qo‘shimchasiz asl shakli — 'verify') ishlatiladi.",
    },
    {
      id: 5,
      type: "mcq",
      prompt:
        "________ in 1998, the landmark study continues to influence renewable energy policy worldwide.",
      options: ["Publishing", "Having publish", "Published", "To publish"],
      correct_option_index: 2,
      correct_answer_text: "Published",
      evidence_quote:
        'A past participle clause replaces a passive relative clause concisely: "Published in 1998, the report reshaped global climate policy."',
      explanation_en:
        "The study received the action (passive meaning: 'Which was published in 1998'), so the past participle 'Published' is correct.",
      explanation_uz:
        "Tadqiqot o‘zi nashr qilmaydi, balki nashr qilinadi (majhul nisbat), shuning uchun Past Participle ('Published') to‘g‘ri.",
    },
    {
      id: 6,
      type: "gap_fill",
      prompt:
        "Fill in ONE preposition: Analysts attribute the startup's rapid expansion ________ its transparent pricing model.",
      options: [],
      correct_option_index: 0,
      correct_answer_text: "to",
      accepted_answers: ["to"],
      evidence_quote: '"attribute success to"',
      explanation_en:
        "The correct academic collocation is 'attribute [effect] to [cause]'.",
      explanation_uz:
        "'Attribute ... to ...' — biror natijani ma’lum sabab bilan bog‘lash ma’nosida 'to' predlogi bilan keladi.",
    },
    {
      id: 7,
      type: "mcq",
      prompt:
        "Coastal wetlands are increasingly planted to ________ the impact of seasonal storm surges.",
      options: ["mitigate", "hesitate", "illustrate", "speculate"],
      correct_option_index: 0,
      correct_answer_text: "mitigate",
      evidence_quote: '"mitigate the impact"',
      explanation_en:
        "'Mitigate the impact' is a high-band academic collocation meaning to make something less severe or harmful.",
      explanation_uz:
        "'Mitigate the impact' — salbiy ta’sirni yumshatish/kamaytirish ma’nosidagi yuqori darajali akademik ibora.",
    },
    {
      id: 8,
      type: "mcq",
      prompt:
        "Hardly ________ the lecture started when the projector suddenly lost power.",
      options: ["did", "had", "was", "has"],
      correct_option_index: 1,
      correct_answer_text: "had",
      evidence_quote:
        'When a sentence begins with a restrictive or negative adverbial such as "Rarely", "Not only", or "Hardly", the subject and auxiliary verb must invert',
      explanation_en:
        "'Hardly had [subject] [V3] when [Past Simple]' is the standard inverted structure for an event immediately followed by another.",
      explanation_uz:
        "'Hardly had ... when ...' qolipi bir voqea boshlanishi bilanoq ikkinchisi sodir bo‘lganini bildiradi va 'had' bilan inversiya qilinadi.",
    },
    {
      id: 9,
      type: "gap_fill",
      prompt:
        "Fill in ONE preposition: Fatigued drivers are significantly more prone ________ sudden lapses in concentration.",
      options: [],
      correct_option_index: 0,
      correct_answer_text: "to",
      accepted_answers: ["to"],
      evidence_quote: '"be prone to errors"',
      explanation_en:
        "The adjective 'prone' is always followed by 'to' ('prone to lapses/errors').",
      explanation_uz:
        "'Prone to' (moyil bo‘lmoq) sifat birikmasi doimo 'to' predlogi bilan ishlatiladi.",
    },
    {
      id: 10,
      type: "mcq",
      prompt:
        "The university senate recommended that every exchange student ________ health coverage upon arrival.",
      options: ["obtains", "obtain", "obtained", "obtaining"],
      correct_option_index: 1,
      correct_answer_text: "obtain",
      evidence_quote:
        'The committee recommended that every applicant submit an original portfolio.',
      explanation_en:
        "Following 'recommended that', the formal subjunctive requires the base verb 'obtain'.",
      explanation_uz:
        "'Recommended that' tuzilmasidan keyin rasmiy ingliz tilida fe’lning asosiy shakli ('obtain') qo‘llaniladi.",
    },
  ],
};

export function generateFallbackTestContent(params: {
  examType: ExamType;
  level: ExamLevel;
  skill: ExamSkill;
  topic: string;
  questionCount: number;
}): { passage_or_transcript: string; questions: TestQuestion[]; topic: string } {
  const { skill, topic, questionCount } = params;

  let base: FallbackTemplate;
  if (skill === "Listening") {
    base = LISTENING_TEMPLATE;
  } else if (skill === "Grammar") {
    base = GRAMMAR_TEMPLATE;
  } else {
    const matched = READING_TEMPLATES.find(
      (t) => t.topic.toLowerCase() === topic.toLowerCase()
    );
    const seedNum =
      params.examType.charCodeAt(0) +
      params.level.charCodeAt(0) +
      params.questionCount;
    base = matched ?? READING_TEMPLATES[seedNum % READING_TEMPLATES.length];
  }

  // Scale cleanly to requested length (10, 20, or 40) while preserving verbatim evidence quotes
  const targetCount = Math.max(5, Math.min(40, questionCount));
  const questions: TestQuestion[] = [];
  for (let i = 0; i < targetCount; i++) {
    const source = base.questions[i % base.questions.length];
    const partLabel =
      targetCount > base.questions.length
        ? ` [Set ${Math.floor(i / base.questions.length) + 1}]`
        : "";
    questions.push({
      ...source,
      id: i + 1,
      prompt: `${source.prompt}${partLabel}`,
    });
  }

  return {
    topic: topic === "Random" ? base.topic : topic,
    passage_or_transcript: base.passage,
    questions,
  };
}
