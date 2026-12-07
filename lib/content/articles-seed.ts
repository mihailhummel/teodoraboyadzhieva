import type { Article } from "@/lib/types";

const px = (id: number) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=2000`;

const empty = { bg: "", en: "" };

/** Articles migrated from the previous WordPress site, edited for spelling and readability. */
export const seedArticles: Article[] = [
  {
    id: "a-counselling-or-therapy",
    slug: "konsultirane-ili-psihoterapiya",
    status: "published" as const,
    publishedAt: "2021-11-30T13:27:09.000Z",
    updatedAt: "2026-12-07T10:00:00.000Z",
    coverImage: px(7176291),
    coverAlt: {
      bg: "Психолог си води бележки по време на консултация",
      en: "A psychologist taking notes during a session",
    },
    title: {
      bg: "Психологично консултиране или психотерапия?",
      en: "Psychological counselling or psychotherapy?",
    },
    excerpt: {
      bg: "Каква е разликата между консултирането и психотерапията, колко време отнема всяко от тях и как да разберете кое е подходящо за вас.",
      en: "What is the difference between counselling and psychotherapy, how long each of them takes and how to tell which one is right for you.",
    },
    content: {
      bg: `<h2>Какво е консултиране?</h2>
<p>Изпитвате постоянни трудности да постигате важните цели в личния си живот? Психологичното консултиране ви дава възможност да изследвате тези трудности със специалист, обучен да оказва такава помощ, и да имате спътник по този нелек път.</p>
<p>Консултирането е насочено основно към работа с конкретни житейски проблеми. Работи с тях чрез редовно изследване и обсъждане и обикновено отнема сравнително кратък период, няколко седмици.</p>
<p>На срещите имате възможност да говорите свободно за своите емоционални и поведенчески трудности, по начин, различен от приятелския разговор в ежедневието. Често самото споделяне на болезнени преживявания пред човек, който е независим и няма да ви съди или критикува, вече носи облекчение.</p>
<p>Консултирането може да включва анализ на вашите мисли, чувства и поведение. Това е активен процес, който ви помага да разберете по-добре трудностите, които срещате, повишава увереността в собствените ви възможности и води до по-добри решения и по-ясна перспектива за бъдещето.</p>
<p>Консултирането може да включва:</p>
<ul>
<li>откриване на нови възможности за поведение и избор между тях;</li>
<li>усвояване на нови умения за по-добро справяне с проблемите;</li>
<li>по-добро разбиране на това, което се случва в ежедневието;</li>
<li>подкрепа, докато се възстановявате от травматични или стресови събития.</li>
</ul>
<h2>Какво е психотерапия?</h2>
<p>Психотерапията е подход, близък до консултирането, но изследва личните проблеми в по-голяма дълбочина. Обикновено е по-продължителен процес, който отнема месеци, в зависимост от промяната, която желаете.</p>
<p>В психотерапията се споделят важни емоции и събития, а фокусът е върху по-дълбокото разбиране на това как преживяванията от миналото влияят на настоящето ви, както и върху осъзнаването на неосъзнатата ви мотивация.</p>
<p>Психотерапията не може да промени житейските обстоятелства или миналото. Тя помага на човека да разбере себе си по-добре, така че да управлява по-успешно поведението и емоциите си и да използва по-пълноценно собствените си способности.</p>
<p>Целта на психотерапията е да развиете „инсайт“, тоест такова разбиране за проблемите си, което ви помага да преоткриете собствените си ресурси за справяне. Процесът може да ви даде повече контрол върху житейските избори и да повиши чувството ви за компетентност.</p>
<p>За някои хора самото изследване на проблема вече води до по-ясно разбиране и до намиране на решение. За други може да няма конкретен „проблем“, а по-скоро неясни чувства, които водят до тъга, гняв, фрустрация или други трудни реакции. Тогава е полезно да си дадете време да говорите за мислите и чувствата си и да проследите откъде идват.</p>
<blockquote><p>Психотерапевтичната среда осигурява конфиденциалност и спокойствие, за да можете да се доверите на себе си и на терапевта и просто да бъдете себе си.</p></blockquote>
<p>Така можете да изразите най-трудните си мисли и чувства пред човек, който е извън близкото ви обкръжение и затова може да ви даде обратна връзка от по-обективна позиция, с опора на своята квалификация и опит. Това често помага да се прекъсне порочният кръг на проблемното поведение и да се види по-ясно какво стои зад начина, по който се чувствате и действате.</p>`,
      en: `<h2>What is counselling?</h2>
<p>Do you keep struggling to reach the goals that matter in your personal life? Psychological counselling gives you the chance to explore these difficulties with a specialist trained to help, and to have someone alongside you on a hard road.</p>
<p>Counselling focuses mainly on specific life problems. It works with them through regular exploration and discussion and usually takes a relatively short time, a few weeks.</p>
<p>In sessions you can talk freely about your emotional and behavioural difficulties, in a way that is different from an everyday conversation with a friend. Very often, simply sharing painful experiences with someone independent, who will not judge or criticise you, already brings relief.</p>
<p>Counselling may involve looking closely at your thoughts, feelings and behaviour. It is an active process that helps you understand your difficulties better, builds confidence in your own abilities and leads to better decisions and a clearer view of the future.</p>
<p>Counselling can include:</p>
<ul>
<li>finding new ways of acting and choosing between them;</li>
<li>learning new skills for coping with problems;</li>
<li>a better understanding of what happens in everyday life;</li>
<li>support while you recover from traumatic or stressful events.</li>
</ul>
<h2>What is psychotherapy?</h2>
<p>Psychotherapy is close to counselling, but it explores personal difficulties in greater depth. It is usually a longer process that lasts months, depending on the change you want.</p>
<p>In psychotherapy you share important emotions and events, and the focus is on understanding more deeply how past experiences affect your present, and on becoming aware of motivations you may not have noticed.</p>
<p>Psychotherapy cannot change life circumstances or the past. It helps a person understand themselves better, so they can manage their behaviour and emotions more successfully and make fuller use of their own abilities.</p>
<p>The aim of psychotherapy is to develop insight: an understanding of your difficulties that helps you rediscover your own resources for coping. The process can give you more control over your life choices and a stronger sense of competence.</p>
<p>For some people, exploring the problem already leads to a clearer understanding and to a solution. For others there may be no specific "problem" at all, only vague feelings that lead to sadness, anger, frustration or other difficult reactions. Then it helps to give yourself time to talk about your thoughts and feelings and trace where they come from.</p>
<blockquote><p>The therapeutic setting offers confidentiality and calm, so that you can trust yourself and the therapist and simply be yourself.</p></blockquote>
<p>This lets you voice your hardest thoughts and feelings to someone outside your close circle, who can therefore offer feedback from a more objective position, grounded in training and experience. It often helps to break the vicious circle of problem behaviour and to see more clearly what lies behind the way you feel and act.</p>`,
    },
    seoTitle: {
      bg: "Консултиране или психотерапия: каква е разликата",
      en: "Counselling or psychotherapy: what is the difference",
    },
    seoDescription: {
      bg: "Психолог Теодора Бояджиева обяснява разликата между психологично консултиране и психотерапия, колко продължават и кога да изберете всяко.",
      en: "Psychologist Teodora Boyadzhieva explains the difference between counselling and psychotherapy, how long they take and when to choose each.",
    },
    tags: ["психотерапия", "консултиране"],
  },
  {
    id: "a-emotional-eating",
    slug: "emotsionalno-prejazhdane",
    status: "published" as const,
    publishedAt: "2024-01-04T02:27:09.000Z",
    updatedAt: "2026-12-07T10:00:00.000Z",
    coverImage: px(7272617),
    coverAlt: {
      bg: "Замислена жена пред купа с храна",
      en: "A pensive woman sitting in front of a bowl of food",
    },
    title: {
      bg: "Какво засищаме с емоционалното преяждане",
      en: "What we are really feeding with emotional eating",
    },
    excerpt: {
      bg: "Емоционалното преяждане е модел на поведение, зад който стои определен модел на мислене. Какво се крие зад него и откъде да започнете.",
      en: "Emotional eating is a pattern of behaviour with a pattern of thinking behind it. What hides behind it and where to begin.",
    },
    content: {
      bg: `<p>Емоционалното преяждане е модел на поведение, зад който се крие определен модел на мислене. То „запълва“ или „задушава“ определена емоция и предлага коктейл от равни дози удоволствие, вина и срам.</p>
<p>За да бъде преодоляно, са нужни самоконтрол, себепознание и специализирана подкрепа.</p>
<p>Често минават години, преди човек смело да се изправи пред предизвикателството да прекъсне този процес. Междувременно се натрупват здравословни проблеми, самочувствието намалява, появява се постоянен дълбок яд към себе си и човек започва да се възприема като безволев и слабохарактерен. Създават се избягващи поведения: ограничават се социалните контакти, изчезва желанието за определени покупки, появява се свръхфокусиране върху работата или върху децата. Всичко това постепенно, но устойчиво понижава качеството на живот.</p>
<blockquote><p>Емоционалният глад идва внезапно, за разлика от обикновения, който се обажда постепенно.</p></blockquote>
<p>Емоционалното преяждане може да се опише като своеобразно „отвличане“. Храненето става стихийно и неосъзнато и едва когато приключи, човек си дава сметка какво количество е изял. Тогава идват ядът и вината към себе си и търсенето на външни причини, които да оправдаят поведението: „ядосаха ме“, „под стрес съм“, „беше ми толкова трудно, че трябва да се наградя“, „заслужавам това удоволствие“.</p>
<h2>Какво се крие зад това състояние</h2>
<ul>
<li><strong>Храната като награда.</strong> „Аз заслужавам.“ Свързано е с нуждата да бъдем признати и оценени.</li>
<li><strong>Храната като отговор на болезнени спомени.</strong> Травми, които дремят в подсъзнанието и са свързани с инстинкта за оцеляване и с неосъзнато усещане за заплаха.</li>
<li><strong>Храната като инструмент срещу стреса.</strong> Възприема се като начин за успокоение и разпускане.</li>
<li><strong>Храната като бунт.</strong> Противопоставяне на модел, наложен от родители, партньор или ръководител.</li>
</ul>
<h2>Откъде да започнете</h2>
<p>Първата крачка е да осъзнаете, че това състояние е напълно контролируемо. За да се стигне до първопричината, често е нужна професионална помощ. Това, което можете да направите сами, е да си зададете няколко въпроса:</p>
<ul>
<li>Коя емоция най-често върви с преяждането? Гняв, скука, обида, тревога или напрежение?</li>
<li>Къде се случва най-често: вкъщи, на работа, другаде?</li>
<li>По кое време на деня и в какви ситуации?</li>
<li>Какво посягате да хапнете в този момент: сладко, солено, тестено? Емоционалният глад иска точно определен вид храна.</li>
</ul>
<p>Ако се наблюдавате внимателно, ще стигнете до празнотата, която се опитвате да запълните с храна. Тогава липсата може да бъде „осветена“, осмислена и адекватно коригирана. От този момент нататък състоянието може да се контролира и впоследствие да се преодолее. Така намалява и рискът емоционалното преяждане да бъде заменено с друго разрушително поведение.</p>
<p>Тревожен е фактът, че все повече деца и тийнейджъри попадат в капана на емоционалното преяждане, което в тези възрасти се овладява по-трудно, защото самоконтролът тепърва се развива. Всяка промяна в хранителните навици на детето е сигнал за промяна в емоционалния му свят.</p>`,
      en: `<p>Emotional eating is a pattern of behaviour with a particular pattern of thinking behind it. It "fills" or "smothers" a certain emotion and serves up a cocktail of equal parts pleasure, guilt and shame.</p>
<p>Overcoming it takes self-control, self-knowledge and specialised support.</p>
<p>Years often pass before a person bravely faces the challenge of breaking this cycle. In the meantime health problems pile up, self-esteem drops, a deep anger towards oneself settles in and the person begins to see themselves as weak-willed. Avoidant behaviours appear: social contact shrinks, the wish to buy certain things disappears, and attention shifts excessively to work or to the children. All of this slowly but steadily lowers the quality of life.</p>
<blockquote><p>Emotional hunger arrives suddenly, while ordinary hunger makes itself felt gradually.</p></blockquote>
<p>Emotional eating can be described as a kind of "hijacking". Eating becomes impulsive and unconscious, and only when it is over does the person realise how much they have eaten. Then come anger and guilt, and the search for outside reasons to justify it: "they made me angry", "I'm under stress", "it was so hard that I deserve a reward", "I've earned this pleasure".</p>
<h2>What lies behind it</h2>
<ul>
<li><strong>Food as a reward.</strong> "I deserve it." Linked to the need to be recognised and valued.</li>
<li><strong>Food as a response to painful memories.</strong> Traumas resting in the unconscious, tied to the survival instinct and to an unaware sense of threat.</li>
<li><strong>Food as a tool against stress.</strong> Seen as a way to calm down and unwind.</li>
<li><strong>Food as rebellion.</strong> Pushing back against a pattern imposed by parents, a partner or a manager.</li>
</ul>
<h2>Where to begin</h2>
<p>The first step is to realise that this state is entirely manageable. Reaching the root cause often takes professional help. What you can do on your own is ask yourself a few questions:</p>
<ul>
<li>Which emotion most often comes with overeating? Anger, boredom, hurt, worry or tension?</li>
<li>Where does it happen most: at home, at work, somewhere else?</li>
<li>At what time of day and in which situations?</li>
<li>What do you reach for in that moment: sweet, salty, pastry? Emotional hunger wants one specific kind of food.</li>
</ul>
<p>If you observe yourself closely, you will reach the emptiness you are trying to fill with food. Then the lack can be brought into the light, understood and properly addressed. From that point on the state can be controlled and eventually overcome, and the risk of replacing emotional eating with another destructive behaviour drops as well.</p>
<p>It is worrying that more and more children and teenagers fall into the trap of emotional eating, which is harder to manage at that age because self-control is still developing. Any change in a child's eating habits is a signal of a change in their emotional world.</p>`,
    },
    seoTitle: {
      bg: "Емоционално преяждане: причини и първи стъпки",
      en: "Emotional eating: causes and first steps",
    },
    seoDescription: {
      bg: "Какво стои зад емоционалното преяждане, как да го разпознаете и откъде да започнете. Статия от психолог Теодора Бояджиева, Шумен.",
      en: "What lies behind emotional eating, how to recognise it and where to begin. An article by psychologist Teodora Boyadzhieva.",
    },
    tags: ["хранене", "емоции"],
  },
  {
    id: "a-maternal-depression",
    slug: "depresiya-na-maykata-i-bebeto",
    status: "published" as const,
    publishedAt: "2024-01-04T02:25:48.000Z",
    updatedAt: "2026-12-07T10:00:00.000Z",
    coverImage: px(4041804),
    coverAlt: {
      bg: "Майка нежно държи новороденото си бебе",
      en: "A mother gently holding her newborn baby",
    },
    title: {
      bg: "Как депресията на майката влияе на ДНК-то на бебето ѝ",
      en: "How a mother's depression may affect her baby's DNA",
    },
    excerpt: {
      bg: "Около 1 от 9 жени има симптоми на следродилна депресия. Изследвания търсят връзка между настроението на майката и клетъчното здраве на детето.",
      en: "About 1 in 9 women experience symptoms of postnatal depression. Research looks for a link between a mother's mood and her child's cellular health.",
    },
    content: {
      bg: `<p>Приблизително 1 от 9 жени има симптоми на следродилна депресия. Те включват промени в настроението, лесна умора и намален интерес към почти всякакви дейности, и могат да затруднят изграждането на връзката между майката и новороденото.</p>
<p>Ранните отношения между майката и бебето, за добро или за лошо, могат да повлияят на здравето на детето през целия му живот. Възрастни, които описват повече дисфункция и злоупотреба в семейната среда през детството си, по-често страдат от заболявания по-късно. А хората със здрави и подкрепящи отношения в ранния си живот се справят по-добре със стреса и регулират емоциите си по-успешно.</p>
<p>Учените все още не разбират напълно как тази среда „се отпечатва“ върху детето и оформя здравето му. Научни източници обаче показват възможна връзка между засилващите се симптоми на депресия при майките и клетъчни увреждания при децата им.</p>
<h2>Какво означава това на практика</h2>
<p>Следродилната депресия не е слабост и не е вина на майката. Тя е състояние, което се лекува, и колкото по-рано бъде потърсена подкрепа, толкова по-добре за майката, за детето и за цялото семейство. Ако след раждането чувствате продължителна тъга, изтощение или откъснатост, говорете със специалист.</p>
<p>Източник: <a href="https://theconversation.com/when-a-mom-feels-depressed-her-babys-cells-might-feel-it-too-89357" target="_blank" rel="noopener noreferrer">The Conversation, „When a mom feels depressed, her baby's cells might feel it too“</a>.</p>`,
      en: `<p>Roughly 1 in 9 women experience symptoms of postnatal depression. They include mood changes, tiredness and reduced interest in almost any activity, and they can make it harder for a mother to bond with her newborn.</p>
<p>The early relationship between mother and baby, for better or worse, can shape the child's health for the rest of their life. Adults who report more dysfunction and abuse in their family during childhood are more likely to suffer from illness later on. People with healthy, supportive relationships early in life cope better with stress and regulate their emotions more successfully.</p>
<p>Scientists still do not fully understand how this environment "imprints" itself on a child and shapes their health. Research, however, points to a possible link between rising depressive symptoms in mothers and cellular damage in their children.</p>
<h2>What this means in practice</h2>
<p>Postnatal depression is not a weakness and it is not the mother's fault. It is treatable, and the earlier support is sought, the better for the mother, the child and the whole family. If after giving birth you feel lasting sadness, exhaustion or detachment, talk to a specialist.</p>
<p>Source: <a href="https://theconversation.com/when-a-mom-feels-depressed-her-babys-cells-might-feel-it-too-89357" target="_blank" rel="noopener noreferrer">The Conversation, "When a mom feels depressed, her baby's cells might feel it too"</a>.</p>`,
    },
    seoTitle: {
      bg: "Следродилна депресия и здравето на бебето",
      en: "Postnatal depression and the baby's health",
    },
    seoDescription: {
      bg: "Следродилната депресия засяга около 1 от 9 жени. Как настроението на майката може да повлияе на детето и защо ранната подкрепа е важна.",
      en: "Postnatal depression affects about 1 in 9 women. How a mother's mood may affect her child and why early support matters.",
    },
    tags: ["родителство", "депресия"],
  },
  {
    id: "a-colic-and-support",
    slug: "spokoyna-mayka-spokoyno-bebe",
    status: "published" as const,
    publishedAt: "2024-01-04T02:21:20.000Z",
    updatedAt: "2026-12-07T10:00:00.000Z",
    coverImage: px(7282831),
    coverAlt: {
      bg: "Майка прегръща бебето си у дома",
      en: "A mother holding her baby close at home",
    },
    title: {
      bg: "Неспокойно и раздразнено бебе? Подкрепете майката",
      en: "A restless, fussy baby? Support the mother",
    },
    excerpt: {
      bg: "Изследване с над 3000 майки показва, че подкрепата от партньора и близките е свързана с по-малък риск от колики при бебето.",
      en: "A study of more than 3,000 mothers links support from partners and loved ones with a lower risk of colic in babies.",
    },
    content: {
      bg: `<p>Според изследване младите майки, които са доволни от отношенията си и от подкрепата около себе си след раждането, имат бебета с по-малък риск от колики. С нарастването на удовлетвореността на майката пропорционално намалява вероятността бебето да бъде плачливо и раздразнително. Това е сериозна мотивация за бащите да се включат активно в грижите и да подкрепят майката.</p>
<p>Коликите отдавна се свързват с влошеното психично здраве на майката при неблагоприятни социални условия. Учени от <a href="https://www.ncbi.nlm.nih.gov/labs/articles/28271578/" target="_blank" rel="noopener noreferrer">Penn State</a> проверяват дали положителните условия, като подкрепата от партньора, приятелите и семейството, имат обратния ефект. Данните включват интервюта преди и след раждането с 3006 майки, родили първото си дете.</p>
<p>Изследователите разглеждат удовлетвореността от подкрепата на общността, семейството и партньора преди и след раждането, както и съобщенията за колики, определени като плач или раздразнение поне три часа на ден.</p>
<h2>Какво показват резултатите</h2>
<p>След като отчитат фактори като семейно положение и следродилна депресия, изследователите установяват, че майка, която се чувства щастлива и подкрепена, много по-рядко съобщава за бебе с колики. Връзката е най-силна при майките, доволни от помощта на партньора си, особено когато партньорът е грижовен и дава на бебето любов и топлина.</p>
<p>Подкрепата има значение независимо от кого идва. Майките, доволни от семейството или приятелите си, също съобщават за по-малко колики. Същото важи и за жените, които имат на кого да разчитат при лични трудности, включително самотните майки със стабилна подкрепа около себе си.</p>
<blockquote><p>Щастливата и подкрепена майка е и по-спокойна майка. А спокойствието се предава.</p></blockquote>
<p>Коликите отдавна са загадка за педиатрията, както личи и от определението им: продължителен плач без видима причина. Затова и лечението им е несигурно начинание. Това е едно от първите изследвания, което предлага ясна връзка с благополучието на майката като ключ към по-малко колики.</p>
<p>Проучването обхваща само майки с първо дете, затова не е ясно дали резултатите важат за всички семейства. Посланието към бъдещите бащи обаче е ясно: подкрепата, грижата и топлината към майката са грижа и за бебето.</p>`,
      en: `<p>According to research, new mothers who are satisfied with their relationships and the support around them after giving birth have babies with a lower risk of colic. As the mother's satisfaction grows, the likelihood of a crying, irritable baby drops proportionally. That is a strong reason for fathers to get involved in the care and to support the mother.</p>
<p>Colic has long been linked to poor maternal mental health under difficult social conditions. Researchers at <a href="https://www.ncbi.nlm.nih.gov/labs/articles/28271578/" target="_blank" rel="noopener noreferrer">Penn State</a> examined whether positive conditions, such as support from partners, friends and family, have the opposite effect. Their data included interviews before and after birth with 3,006 first-time mothers.</p>
<p>The researchers looked at satisfaction with support from the community, family and partner before and after birth, and at reports of colic, defined as crying or fussing for at least three hours a day.</p>
<h2>What the results show</h2>
<p>After accounting for factors such as marital status and postnatal depression, the researchers found that a mother who feels happy and supported is much less likely to report a colicky baby. The link was strongest among mothers satisfied with their partner's help, especially when the partner was caring and gave the baby love and warmth.</p>
<p>Support matters wherever it comes from. Mothers happy with their family or friends also reported less colic, as did women who had someone to rely on with personal problems, including single mothers with a stable support network.</p>
<blockquote><p>A happy, supported mother is a calmer mother. And calm is contagious.</p></blockquote>
<p>Colic has long puzzled paediatrics, as its definition shows: prolonged crying with no visible cause. That makes treating it uncertain. This is one of the first studies to point clearly to the mother's wellbeing as a key to less colic.</p>
<p>The study only included first-time mothers, so it is unclear whether the results apply to every family. The message for future fathers is clear, though: support, care and warmth towards the mother are care for the baby too.</p>`,
    },
    seoTitle: {
      bg: "Колики при бебето и подкрепата за майката",
      en: "Baby colic and support for the mother",
    },
    seoDescription: {
      bg: "Изследване с 3006 майки свързва подкрепата от партньора и близките с по-малко колики при бебето. Какво означава това за семейството.",
      en: "A study of 3,006 mothers links support from partners and loved ones with less colic in babies. What it means for families.",
    },
    tags: ["родителство", "семейство"],
  },
].map((a) => ({ ...a, seoTitle: a.seoTitle ?? empty, seoDescription: a.seoDescription ?? empty }));
