import type { ServiceId } from "@/lib/i18n/config";
import type { Localized } from "@/lib/types";

const px = (id: number) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=2000`;

export type Service = {
  id: ServiceId;
  image: string;
  imageAlt: Localized;
  title: Localized;
  menuTitle: Localized;
  short: Localized;
  lead: Localized;
  body: Localized<string[]>;
  listTitle?: Localized;
  list?: Localized<string[]>;
  highlight?: Localized;
  /** Id of a price row in settings. Without it the page shows "price on request". */
  priceId?: string;
  priceNote?: Localized;
  seoTitle: Localized;
  seoDescription: Localized;
  related: ServiceId[];
};

export const services: Service[] = [
  {
    id: "individual",
    image: px(7176322),
    imageAlt: {
      bg: "Клиент разговаря с психолог, който си води бележки",
      en: "A client talking with a psychologist who is taking notes",
    },
    title: { bg: "Индивидуално консултиране и психотерапия", en: "Individual counselling and psychotherapy" },
    menuTitle: { bg: "Индивидуално консултиране", en: "Individual counselling" },
    short: {
      bg: "Лично пространство за разговор, когато тревогата, тъгата или житейските обрати тежат повече, отколкото можете да носите сами.",
      en: "A private space to talk when worry, sadness or life's turns weigh more than you can carry alone.",
    },
    lead: {
      bg: "Ако сте в трудна житейска ситуация, загубили сте душевния си покой, имате въпроси към себе си и към близките си, съмнения или страхове, консултацията е място, където да намерите опора и посока.",
      en: "If you are going through a difficult time, have lost your peace of mind, have questions about yourself and the people close to you, doubts or fears, a session is a place to find support and direction.",
    },
    body: {
      bg: [
        "Срещите могат да бъдат краткосрочни, от една до няколко, или по-продължителни. Това зависи от целта, която си поставяте и която обсъждаме още на първата среща.",
        "Можете да споделите всичко. Осигурявам пълна дискретност и конфиденциалност и подхождам индивидуално към всеки човек и всяка история.",
        "В работата си използвам методи и техники от когнитивно-поведенческата терапия и позитивната психотерапия, а когато е подходящо, и хипнотерапия. Работя с възрастни, деца и юноши, като съобразявам терапевтичния подход с индивидуалните потребности на всеки.",
      ],
      en: [
        "Sessions can be short term, from one to a few meetings, or longer. It depends on the goal you set, which we discuss in our very first meeting.",
        "You can share anything. I guarantee full discretion and confidentiality and approach every person and every story individually.",
        "I use methods and techniques from cognitive behavioural therapy and positive psychotherapy and, where appropriate, hypnotherapy. I work with adults, children and teenagers, adapting the therapeutic approach to each person's needs.",
      ],
    },
    highlight: {
      bg: "Срещите с психолог не са само за кризите. Те са и за моментите, в които искате да разберете себе си по-добре.",
      en: "Seeing a psychologist is not only for a crisis. It is also for the moments when you want to understand yourself better.",
    },
    priceId: "individual",
    seoTitle: {
      bg: "Индивидуална психотерапия и консултиране в Шумен",
      en: "Individual therapy and counselling in Shumen",
    },
    seoDescription: {
      bg: "Индивидуални консултации и психотерапия при тревожност, паник атаки, депресия, стрес и житейски кризи. Психолог Теодора Бояджиева, Шумен и онлайн.",
      en: "Individual counselling and psychotherapy for anxiety, panic attacks, depression, stress and life crises. Psychologist Teodora Boyadzhieva, Shumen and online.",
    },
    related: ["online", "hypnotherapy", "couples"],
  },
  {
    id: "couples",
    image: px(12584122),
    imageAlt: { bg: "Двама партньори се държат за ръце", en: "Two partners holding hands" },
    title: { bg: "Консултиране на двойки", en: "Couples counselling" },
    menuTitle: { bg: "Консултиране на двойки", en: "Couples counselling" },
    short: {
      bg: "За двойки в труден период и за двойки, които просто искат да се чуват и разбират по-добре.",
      en: "For couples going through a hard time and for couples who simply want to hear and understand each other better.",
    },
    lead: {
      bg: "Двойката ви преминава през сложен период, стресови външни събития или е пред труден избор? Консултирането е подходящо не само когато има криза, но и когато искате да укрепите връзката си.",
      en: "Is your relationship going through a complicated period, stressful events or a difficult choice? Counselling is not only for times of crisis but also for couples who want to strengthen their bond.",
    },
    body: {
      bg: [
        "Срещите помагат да откриете нови възможности за сближаване и да преоткриете другия, да бъдете по-искрени един с друг и да се научите да забелязвате, слушате и разбирате партньора си.",
        "Работя с двамата партньори заедно, а при нужда и с всеки поотделно. Системният подход разглежда връзката като цяло, в което промяната при единия променя и другия.",
      ],
      en: [
        "Sessions help you find new ways to grow closer and rediscover each other, to be more honest, and to learn to notice, listen to and understand your partner.",
        "I work with both partners together and, when needed, with each of them separately. The systemic approach sees the relationship as a whole, in which a change in one person changes the other too.",
      ],
    },
    listTitle: { bg: "С какво можем да работим", en: "What we can work on" },
    list: {
      bg: [
        "Ревност и обсебване",
        "Изневяра и възстановяване на доверието",
        "Усещане за самота във връзката",
        "Чувство, че партньорът не ви разбира",
        "Чувство, че сте нежелани и нехаресвани",
        "Липса на емпатия и близост",
        "Чести спорове и конфликти",
        "Несходство в характерите",
        "Трудности в общуването",
        "Проблеми с роднините на партньора",
        "Сексуални трудности в двойката",
        "Психическо и физическо насилие",
        "Следродилна депресия",
        "Отглеждане и възпитание на деца",
        "Въпроси, свързани с осиновяване",
      ],
      en: [
        "Jealousy and possessiveness",
        "Infidelity and rebuilding trust",
        "Feeling lonely in the relationship",
        "Feeling that your partner does not understand you",
        "Feeling unwanted or unloved",
        "Lack of empathy and closeness",
        "Frequent arguments and conflict",
        "Clashing personalities",
        "Communication difficulties",
        "Problems with your partner's relatives",
        "Sexual difficulties",
        "Psychological and physical abuse",
        "Postnatal depression",
        "Raising and parenting children",
        "Questions around adoption",
      ],
    },
    priceId: "family",
    seoTitle: { bg: "Консултиране на двойки в Шумен и онлайн", en: "Couples counselling in Shumen and online" },
    seoDescription: {
      bg: "Психолог за двойки в Шумен: ревност, изневяра, конфликти, липса на доверие и близост. Консултации на място и онлайн с Теодора Бояджиева.",
      en: "Couples counselling in Shumen: jealousy, infidelity, conflict, lack of trust and closeness. In person and online with Teodora Boyadzhieva.",
    },
    related: ["family", "individual", "online"],
  },
  {
    id: "family",
    image: px(29345277),
    imageAlt: {
      bg: "Семейство с дете се разхожда по горска пътека",
      en: "A family with a child walking along a forest path",
    },
    title: { bg: "Семейно консултиране: деца и родители", en: "Family counselling: children and parents" },
    menuTitle: { bg: "Семейно консултиране", en: "Family counselling" },
    short: {
      bg: "Когато на консултация идва цялото семейство, защото промяната при един се отразява на всички.",
      en: "When the whole family comes to the session, because a change in one person affects everyone.",
    },
    lead: {
      bg: "Семейното консултиране е форма на работа, при която на среща с психолога идва цялото семейство: майка, баща и деца.",
      en: "Family counselling is a way of working in which the whole family comes to the session together: mother, father and children.",
    },
    body: {
      bg: [
        "Когато работя със семейството, го виждам като цялостна система, в която всички са свързани и поведението на един човек влияе на останалите. Затова, когато някой от членовете има здравословни, житейски или психологични трудности, помощта е насочена не само към него, но и към начина, по който участието на останалите влияе на решаването на проблема.",
        "Често трудностите на детето се разрешават най-добре, когато се работи с цялото семейство. Колкото по-малко е детето, толкова по-силна е тази зависимост.",
        "Ако проблемът е в отношенията между съпрузите, препоръчвам участието и на двамата, въпреки че консултирането може да се провежда и поотделно.",
      ],
      en: [
        "When I work with a family, I see it as a whole system in which everyone is connected and one person's behaviour affects the rest. So when a family member faces health, life or psychological difficulties, help is aimed not only at that person but also at how the others' involvement shapes the solution.",
        "A child's difficulties are often best resolved by working with the whole family. The younger the child, the stronger this effect.",
        "If the difficulty lies in the relationship between the parents, I recommend that both take part, although sessions can also be held separately.",
      ],
    },
    listTitle: { bg: "Кога семейното консултиране помага", en: "When family counselling helps" },
    list: {
      bg: [
        "Конфликти между родители и деца",
        "Агресия, психическо и физическо насилие",
        "Следродилна депресия",
        "Отглеждане и възпитание на деца",
        "Самотни родители",
        "Въпроси, свързани с осиновяване",
        "Трудни преходи: раждане, развод, преместване, загуба",
      ],
      en: [
        "Conflict between parents and children",
        "Aggression, psychological and physical abuse",
        "Postnatal depression",
        "Raising and parenting children",
        "Single parenting",
        "Questions around adoption",
        "Difficult transitions: a new baby, divorce, moving, loss",
      ],
    },
    priceId: "family",
    seoTitle: { bg: "Семеен психолог в Шумен: деца и родители", en: "Family therapy in Shumen: children and parents" },
    seoDescription: {
      bg: "Семейно консултиране в Шумен по системния подход: конфликти, възпитание на деца, трудни преходи и следродилна депресия. Теодора Бояджиева.",
      en: "Systemic family counselling in Shumen: conflict, parenting, difficult transitions and postnatal depression. Teodora Boyadzhieva.",
    },
    related: ["children", "couples", "trainings"],
  },
  {
    id: "children",
    image: px(3662630),
    imageAlt: {
      bg: "Дете рисува с цветни моливи до дървени играчки",
      en: "A child drawing with coloured pencils next to wooden toys",
    },
    title: { bg: "Психолог за деца и юноши", en: "Psychologist for children and teenagers" },
    menuTitle: { bg: "Деца и юноши", en: "Children and teenagers" },
    short: {
      bg: "Децата рядко казват с думи, че нещо ги тревожи. Казват го с поведение. Помагам да разберем какво се крие зад него.",
      en: "Children rarely put their worries into words. They show them through behaviour. I help families understand what lies behind it.",
    },
    lead: {
      bg: "Раздразнителност, страхове, отказ от училище, затваряне в себе си, промени в съня или храненето. Това често са начините, по които детето показва, че нещо в света му не е наред.",
      en: "Irritability, fears, refusing to go to school, withdrawal, changes in sleep or eating. These are often the ways a child shows that something in their world is not right.",
    },
    body: {
      bg: [
        "Имам опит като училищен психолог в ПМГ „Нанчо Попович“ в Шумен и работя с деца и тийнейджъри както индивидуално, така и заедно с родителите им.",
        "Работата е съобразена с възрастта. С по-малките деца общуваме чрез игра, рисуване и арт техники. С тийнейджърите разговаряме като с равни, с уважение към тяхната гледна точка.",
        "Родителите са важна част от процеса. Обикновено първата среща е с родителя или с родителя и детето заедно, за да разберем какво се случва и как най-добре да помогнем.",
      ],
      en: [
        "I have worked as a school psychologist at the Nancho Popovich Mathematics High School in Shumen and I see children and teenagers both on their own and together with their parents.",
        "The work is adapted to the child's age. With younger children we communicate through play, drawing and art techniques. With teenagers we talk as equals, with respect for their point of view.",
        "Parents are an important part of the process. The first meeting is usually with the parent, or with the parent and child together, so we can understand what is happening and how best to help.",
      ],
    },
    listTitle: { bg: "С какво помагам", en: "How I can help" },
    list: {
      bg: [
        "Поведенчески трудности и непослушание",
        "Емоционална лабилност и изблици на гняв",
        "Тревожност и страхове",
        "Трудности в училище, концентрация и мотивация",
        "Затруднения в общуването с връстници",
        "Ниска самооценка при тийнейджъри",
        "Промени в храненето и съня",
        "Преживяване на развод, загуба или преместване",
        "Кризи на порастването",
      ],
      en: [
        "Behavioural difficulties and defiance",
        "Emotional instability and outbursts of anger",
        "Anxiety and fears",
        "Problems at school, concentration and motivation",
        "Difficulties getting along with peers",
        "Low self-esteem in teenagers",
        "Changes in eating and sleep",
        "Coping with divorce, loss or moving home",
        "Growing-up crises",
      ],
    },
    priceId: "individual",
    seoTitle: { bg: "Детски психолог в Шумен: деца и тийнейджъри", en: "Child and teen psychologist in Shumen" },
    seoDescription: {
      bg: "Детски и юношески психолог в Шумен: поведенчески трудности, тревожност, гняв, проблеми в училище и кризи на порастването. Теодора Бояджиева.",
      en: "Child and adolescent psychologist in Shumen: behavioural difficulties, anxiety, anger, school problems and growing-up crises.",
    },
    related: ["family", "individual", "trainings"],
  },
  {
    id: "online",
    image: px(7241619),
    imageAlt: { bg: "Човек пише на лаптоп у дома", en: "A person typing on a laptop at home" },
    title: { bg: "Онлайн консултиране", en: "Online counselling" },
    menuTitle: { bg: "Онлайн консултиране", en: "Online counselling" },
    short: {
      bg: "Психологична подкрепа на български език, от където и да сте, в час, който пасва на деня ви.",
      en: "Psychological support in Bulgarian, wherever you are, at a time that fits your day.",
    },
    lead: {
      bg: "Онлайн консултациите са пълноценна алтернатива на срещите в кабинета. Получавате качествена помощ от специалист, без да се налага да напускате дома си.",
      en: "Online sessions are a full alternative to meeting in the office. You receive quality help from a specialist without leaving your home.",
    },
    body: {
      bg: [
        "В днешния забързан свят не всеки може да отделя време за редовни посещения. Други нямат физически достъп до специалист, защото живеят в по-малко населено място или в чужбина и предпочитат да говорят на родния си език.",
        "Запазвате час през сайта и избирате „Онлайн“. Преди срещата получавате връзка за видео разговор. Нужни са ви само стабилна интернет връзка, слушалки и тихо място, където никой няма да ви прекъсва.",
      ],
      en: [
        "In today's busy world not everyone can find time for regular visits. Others have no physical access to a specialist because they live in a small town or abroad and prefer to talk in their native language.",
        "Book a time on the website and choose \"Online\". Before the session you receive a link for a video call. All you need is a stable connection, headphones and a quiet place where no one will interrupt you.",
      ],
    },
    listTitle: { bg: "Предимства на онлайн срещите", en: "Why people choose online sessions" },
    list: {
      bg: [
        "Избирате удобен час, съобразен с другите ви ангажименти",
        "Сами избирате формата: аудио или видео връзка",
        "Пълна конфиденциалност и сигурност",
        "За много хора е по-лесно да говорят за себе си от познатата обстановка у дома",
        "Подходящо за българи в чужбина, които искат да говорят на родния си език",
      ],
      en: [
        "You choose a time that suits your other commitments",
        "You choose the format: audio or video",
        "Full confidentiality and security",
        "Many people find it easier to open up from the familiar comfort of home",
        "Ideal for Bulgarians abroad who want to talk in their native language",
      ],
    },
    priceId: "individual",
    priceNote: {
      bg: "Онлайн консултациите са на същата цена като срещите в кабинета.",
      en: "Online sessions cost the same as sessions in the office.",
    },
    seoTitle: { bg: "Онлайн психолог на български език", en: "Online Bulgarian-speaking psychologist" },
    seoDescription: {
      bg: "Онлайн консултации с психолог на български език от всяка точка на света. Видео или аудио разговор, пълна конфиденциалност. Теодора Бояджиева.",
      en: "Online sessions with a Bulgarian psychologist from anywhere in the world. Video or audio, full confidentiality. Teodora Boyadzhieva.",
    },
    related: ["individual", "couples", "hypnotherapy"],
  },
  {
    id: "hypnotherapy",
    image: px(31238048),
    imageAlt: {
      bg: "Слънчева светлина прониква през мъглива гора",
      en: "Sunlight filtering through a misty forest",
    },
    title: { bg: "Хипноза и хипнотерапия", en: "Hypnosis and hypnotherapy" },
    menuTitle: { bg: "Хипнотерапия", en: "Hypnotherapy" },
    short: {
      bg: "Дълбока релаксация и фокусирано внимание, които помагат при тревожност, страхове, навици и психосоматични оплаквания.",
      en: "Deep relaxation and focused attention that help with anxiety, fears, habits and psychosomatic complaints.",
    },
    lead: {
      bg: "Хипнотерапията използва естественото състояние на дълбока релаксация и фокусирано внимание, за да работи с тревожност, страхове, навици и психосоматични оплаквания.",
      en: "Hypnotherapy uses the natural state of deep relaxation and focused attention to work with anxiety, fears, habits and psychosomatic complaints.",
    },
    body: {
      bg: [
        "Хипнозата не е загуба на контрол. По време на сесията сте в съзнание, чувате всичко и можете да прекъснете по всяко време. Състоянието е близко до онези моменти, в които сте напълно погълнати от книга или музика.",
        "Хипнотерапията не е чудодейно средство. Използвам я като част от цялостен терапевтичен план, след първоначална консултация, на която преценяваме дали е подходяща за вас. Имам квалификация по хипноза и хипнотерапия от Българската асоциация по хипноза и хипнотерапия.",
      ],
      en: [
        "Hypnosis is not a loss of control. During a session you are conscious, you hear everything and you can stop at any time. The state is close to those moments when you are completely absorbed in a book or music.",
        "Hypnotherapy is not a miracle cure. I use it as part of a complete therapy plan, after an initial consultation in which we decide whether it suits you. I am qualified in hypnosis and hypnotherapy by the Bulgarian Association of Hypnosis and Hypnotherapy.",
      ],
    },
    listTitle: { bg: "Кога може да помогне", en: "When it can help" },
    list: {
      bg: [
        "Тревожност и постоянно напрежение",
        "Страхове и фобии",
        "Проблеми със съня",
        "Психосоматични оплаквания",
        "Промяна на навици, например тютюнопушене",
        "Подготовка за изпити, изяви и важни събития",
        "Повече увереност и вътрешно спокойствие",
      ],
      en: [
        "Anxiety and constant tension",
        "Fears and phobias",
        "Sleep problems",
        "Psychosomatic complaints",
        "Changing habits, such as smoking",
        "Preparing for exams, performances and important events",
        "More confidence and inner calm",
      ],
    },
    highlight: {
      bg: "Хипнотерапия не се прилага при някои тежки психични състояния. Ще обсъдим това внимателно още на първата среща.",
      en: "Hypnotherapy is not used with some severe mental health conditions. We will discuss this carefully at the first meeting.",
    },
    seoTitle: { bg: "Хипнотерапия в Шумен", en: "Hypnotherapy in Shumen" },
    seoDescription: {
      bg: "Хипноза и хипнотерапия в Шумен при тревожност, страхове, проблеми със съня и психосоматични оплаквания. Сертифициран хипнотерапевт Теодора Бояджиева.",
      en: "Hypnosis and hypnotherapy in Shumen for anxiety, fears, sleep problems and psychosomatic complaints. Certified hypnotherapist Teodora Boyadzhieva.",
    },
    related: ["individual", "online", "group"],
  },
  {
    id: "group",
    image: px(5711023),
    imageAlt: {
      bg: "Група хора, седнали в кръг в светла зала",
      en: "A group of people sitting in a circle in a bright room",
    },
    title: { bg: "Групова терапия", en: "Group therapy" },
    menuTitle: { bg: "Групова терапия", en: "Group therapy" },
    short: {
      bg: "Малка група, в която можете да видите себе си през срещата с другите и да откриете, че не сте сами.",
      en: "A small group where you see yourself through meeting others and discover that you are not alone.",
    },
    lead: {
      bg: "Груповата терапия е подходяща, когато искате да развиете умения за общуване или когато трудностите ви са свързани с отношенията с другите хора.",
      en: "Group therapy suits you when you want to develop communication skills or when your difficulties are linked to relationships with other people.",
    },
    body: {
      bg: [
        "В групата общувате с няколко души, наблюдавате себе си в това взаимодействие, разпознавате и управлявате емоциите си и получавате ново преживяване, което отваря път към промяната.",
        "Груповите сесии продължават от 75 до 90 минути. В група участват до 12 души и един или двама фасилитатори. Участниците се разпределят според потребностите си: понякога е по-полезно да сте с хора с подобни трудности, а понякога в група, в която всеки носи различна история.",
        "Информация за предстоящите групи можете да получите по телефона или чрез формата за контакт.",
      ],
      en: [
        "In a group you interact with several people, observe yourself in that interaction, recognise and manage your emotions and gain a new experience that opens the way to change.",
        "Group sessions last 75 to 90 minutes. A group has up to 12 participants and one or two facilitators. Participants are placed according to their needs: sometimes it helps to be with people facing similar difficulties, sometimes in a group where everyone brings a different story.",
        "For information on upcoming groups, call or use the contact form.",
      ],
    },
    seoTitle: { bg: "Групова терапия в Шумен", en: "Group therapy in Shumen" },
    seoDescription: {
      bg: "Групова психотерапия в Шумен: малки групи до 12 участници, сесии от 75 до 90 минути. Умения за общуване и емоционална подкрепа.",
      en: "Group psychotherapy in Shumen: small groups of up to 12, sessions of 75 to 90 minutes. Communication skills and emotional support.",
    },
    related: ["trainings", "individual", "hypnotherapy"],
  },
  {
    id: "trainings",
    image: px(33714910),
    imageAlt: {
      bg: "Участници слушат внимателно по време на семинар",
      en: "Participants listening attentively during a seminar",
    },
    title: { bg: "Тренинги и групи", en: "Trainings and workshops" },
    menuTitle: { bg: "Тренинги", en: "Trainings" },
    short: {
      bg: "Интензивни обучения, в които теорията е кратка, а практиката е много. За личностно развитие, родители и бъдещи родители.",
      en: "Intensive workshops with short theory and plenty of practice. For personal growth, parents and parents-to-be.",
    },
    lead: {
      bg: "Тренингът е интензивна форма на обучение, която съчетава кратки теоретични части с практическо усвояване на умения.",
      en: "A training is an intensive form of learning that combines short theoretical parts with hands-on practice.",
    },
    body: {
      bg: [
        "Това е един от водещите методи на практическата психология. Използва психотерапевтични и психокорекционни техники, както и методи за активно учене.",
        "Целта е да се развият самопознанието, самоконтролът, общуването, взаимодействието с другите и професионалните умения на всеки участник. Форматът и продължителността се определят от темата и от групата.",
        "Темата за бременността и осъзнатото родителство ми е особено близка: първата ми специалност е акушерство.",
      ],
      en: [
        "It is one of the leading methods of applied psychology, using psychotherapeutic and corrective techniques as well as active learning methods.",
        "The aim is to develop each participant's self-awareness, self-control, communication, interaction with others and professional skills. The format and length depend on the topic and the group.",
        "Pregnancy and conscious parenting are especially close to my heart: my first profession was midwifery.",
      ],
    },
    listTitle: { bg: "Теми, които провеждам", en: "Topics I run" },
    list: {
      bg: [
        "Себепознание и личностно развитие",
        "Интелигентните емоции",
        "Психология за родители",
        "Родителство и кризите на порастването",
        "Бременност и осъзнато родителство",
      ],
      en: [
        "Self-knowledge and personal growth",
        "Emotional intelligence",
        "Psychology for parents",
        "Parenting through growing-up crises",
        "Pregnancy and conscious parenting",
      ],
    },
    seoTitle: { bg: "Психологически тренинги и групи в Шумен", en: "Psychology workshops in Shumen" },
    seoDescription: {
      bg: "Тренинги по себепознание, емоционална интелигентност, психология за родители, бременност и осъзнато родителство в Шумен.",
      en: "Workshops on self-knowledge, emotional intelligence, psychology for parents, pregnancy and conscious parenting in Shumen.",
    },
    related: ["group", "family", "children"],
  },
];

export function getService(id: ServiceId): Service {
  return services.find((s) => s.id === id)!;
}

/** The full list of conditions from the old "Services and prices" page, grouped for readability. */
export const conditionGroups: Array<{ title: Localized; items: Localized<string[]> }> = [
  {
    title: { bg: "Тревожност и страхове", en: "Anxiety and fears" },
    items: {
      bg: [
        "Тревожност",
        "Паническо разстройство и паник атаки",
        "Фобии: клаустрофобия, агорафобия, социална фобия",
        "Страхови състояния и страхова невроза",
        "Хипохондрия, страх за здравето",
        "Обсесивно-компулсивно разстройство (ОКР)",
        "Натрапливи мисли и ритуали",
        "Неврози",
      ],
      en: [
        "Anxiety",
        "Panic disorder and panic attacks",
        "Phobias: claustrophobia, agoraphobia, social phobia",
        "Fear states and anxiety neurosis",
        "Health anxiety (hypochondria)",
        "Obsessive-compulsive disorder (OCD)",
        "Intrusive thoughts and rituals",
        "Neuroses",
      ],
    },
  },
  {
    title: { bg: "Настроение и емоции", en: "Mood and emotions" },
    items: {
      bg: [
        "Депресия",
        "Биполярно афективно разстройство, като подкрепа към лечението",
        "Свръхемоционалност и емоционална лабилност",
        "Вътрешен дискомфорт",
        "Гняв, агресия и автоагресия",
        "Изграждане на самоконтрол",
      ],
      en: [
        "Depression",
        "Bipolar disorder, alongside medical treatment",
        "Heightened emotionality and emotional instability",
        "Inner discomfort",
        "Anger, aggression and self-harm",
        "Building self-control",
      ],
    },
  },
  {
    title: { bg: "Стрес, травма и промяна", en: "Stress, trauma and change" },
    items: {
      bg: [
        "Стрес и прегаряне",
        "Посттравматичен стрес",
        "Справяне с промяна и загуба",
        "Житейски кризи",
        "Проблеми на работното място",
        "Психично възстановяване при и след физическо заболяване",
      ],
      en: [
        "Stress and burnout",
        "Post-traumatic stress",
        "Coping with change and loss",
        "Life crises",
        "Problems at work",
        "Emotional recovery during and after physical illness",
      ],
    },
  },
  {
    title: { bg: "Тяло, хранене и навици", en: "Body, eating and habits" },
    items: {
      bg: [
        "Хранителни разстройства: анорексия, булимия, пристъпно и емоционално преяждане, орторексия",
        "Психосоматични симптоми",
        "Нарушения на вегетативната нервна система",
        "Проблеми със съня",
        "Сексуални проблеми",
        "Зависимости: алкохол, никотин, медикаменти, хазарт, компютър",
        "Клептомания",
      ],
      en: [
        "Eating disorders: anorexia, bulimia, binge and emotional eating, orthorexia",
        "Psychosomatic symptoms",
        "Autonomic nervous system disorders",
        "Sleep problems",
        "Sexual difficulties",
        "Addictions: alcohol, nicotine, medication, gambling, gaming",
        "Kleptomania",
      ],
    },
  },
  {
    title: { bg: "Самооценка и поведение", en: "Self-esteem and behaviour" },
    items: {
      bg: [
        "Ниска самооценка",
        "Неувереност и нерешителност",
        "Деструктивно и асоциално поведение",
        "Говорни нарушения",
        "Трудности с паметта и концентрацията",
      ],
      en: [
        "Low self-esteem",
        "Insecurity and indecision",
        "Destructive and antisocial behaviour",
        "Speech difficulties",
        "Memory and concentration problems",
      ],
    },
  },
];
