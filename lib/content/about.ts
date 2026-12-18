import type { Localized } from "@/lib/types";

export const about = {
  intro: {
    bg: "Казвам се Теодора Бояджиева и съм психолог-консултант, психотерапевт, хипнотерапевт и медицински специалист.",
    en: "My name is Teodora Boyadzhieva. I am a counselling psychologist, psychotherapist, hypnotherapist and medical professional.",
  } as Localized,
  paragraphs: {
    bg: [
      "Занимавам се с психологично консултиране и психотерапия на лични проблеми във всички сфери на човешкия живот и имам дълги години опит в здравеопазването.",
      "В работата си използвам методи и техники от когнитивно-поведенческата и позитивната психотерапия, както и разнообразни консултативни подходи, усвоени в процеса на професионалното ми обучение. Практикувам също EMDR, хипноза и хипнотерапия.",
      "Провеждам психологически консултации и терапия в Шумен и онлайн, в подкрепа на хора, които преживяват тревожност, паник атаки, депресия, житейски кризи, поведенчески и емоционални затруднения. Работя също с хора, изправени пред тежки онкологични заболявания, като им оказвам психологическа подкрепа в процеса на диагностициране, лечение и адаптация към предизвикателствата, свързани със заболяването.",
    ],
    en: [
      "I offer psychological counselling and psychotherapy for personal difficulties in every area of life, and I have many years of experience in healthcare.",
      "I use methods and techniques from cognitive behavioural and positive psychotherapy, along with a range of counselling approaches gained through my professional training. I also practise EMDR, hypnosis and hypnotherapy.",
      "I offer psychological counselling and therapy in Shumen and online, supporting people who live with anxiety, panic attacks, depression, life crises, and behavioural or emotional difficulties. I also work with people facing serious oncological illness, offering psychological support through diagnosis, treatment and adapting to the challenges the illness brings.",
    ],
  } as Localized<string[]>,
  quote: {
    bg: "Трудните събития не изчезват, но могат да се превърнат от нещо, което блокира живота ни, в опит, от който сме се научили да се справяме по-добре.",
    en: "Difficult events do not disappear, but they can turn from something that blocks our life into an experience that taught us to cope better.",
  } as Localized,
  /** Short line for the home intro, taken from the old home page. */
  highlight: {
    bg: "Нека работим заедно, за да внесем баланс, увереност и вътрешна устойчивост във вашия свят.",
    en: "Let us work together to bring balance, confidence and inner resilience into your world.",
  } as Localized,
  methods: [
    { bg: "Когнитивно поведенческа терапия", en: "Cognitive behavioural therapy" },
    { bg: "Позитивна психотерапия", en: "Positive psychotherapy" },
    {
      bg: "EMDR (Eye Movement Desensitization and Reprocessing)",
      en: "EMDR (Eye Movement Desensitization and Reprocessing)",
      short: "EMDR",
    },
    { bg: "Хипноза и хипнотерапия", en: "Hypnosis and hypnotherapy" },
    { bg: "Арт терапия", en: "Art therapy" },
    { bg: "Работа с психосоматика", en: "Psychosomatic work" },
  ] as Array<Localized & { short?: string }>,
  education: [
    {
      title: {
        bg: "Бакалавър по психология и магистър по психологично консултиране",
        en: "BA in Psychology and MA in Psychological Counselling",
      },
      place: {
        bg: "ВСУ „Черноризец Храбър“, с пълно отличие",
        en: "Varna Free University Chernorizets Hrabar, with highest honours",
      },
    },
    {
      title: {
        bg: "Следдипломна квалификация „Клинична и консултативна психология“",
        en: "Postgraduate qualification in Clinical and Counselling Psychology",
      },
      place: { bg: "СУ „Св. Климент Охридски“, София", en: "Sofia University St. Kliment Ohridski" },
    },
    {
      title: { bg: "Бакалавър, медицински специалист „Акушерка“", en: "BSc Midwifery, medical professional" },
      place: { bg: "Медицински университет, Варна", en: "Medical University of Varna" },
    },
  ] as Array<{ title: Localized; place: Localized }>,
  qualifications: [
    {
      title: { bg: "Когнитивно-поведенческа терапия (КПТ)", en: "Cognitive behavioural therapy (CBT)" },
      place: {
        bg: "Психотерапевт в обучение, с обучител доц. д-р П. Петкова",
        en: "Psychotherapist in training under Assoc. Prof. Dr P. Petkova",
      },
    },
    {
      title: { bg: "Позитивна психотерапия", en: "Positive psychotherapy" },
      place: { bg: "Майсторско ниво, Дружество по позитивна психотерапия", en: "Master level, Society for Positive Psychotherapy" },
    },
    {
      title: { bg: "Хипноза и хипнотерапия", en: "Hypnosis and hypnotherapy" },
      place: {
        bg: "Българска асоциация по хипноза и хипнотерапия (БАХХ)",
        en: "Bulgarian Association of Hypnosis and Hypnotherapy",
      },
    },
    {
      title: {
        bg: "EMDR (Eye Movement Desensitization and Reprocessing) техника",
        en: "EMDR (Eye Movement Desensitization and Reprocessing)",
      },
      place: {
        bg: "Обучение при д-р Уди Орен, оторизиран преподавател на EMDR Institute USA",
        en: "Trained by Dr Udi Oren, authorised trainer of the EMDR Institute USA",
      },
    },
    {
      title: { bg: "Арт терапия", en: "Art therapy" },
      place: {
        bg: "Основи на арт терапията; „Маските на агресията“ с доц. Циркова; „Лечение на травми с арт терапия“ с Катрин Роджърс Джонс и Елица Великова",
        en: "Foundations of art therapy; \"The Masks of Aggression\" with Assoc. Prof. Tsirkova; \"Treating Trauma with Art Therapy\" with Katrin Rogers Jones and Elitsa Velikova",
      },
    },
    {
      title: { bg: "Психосоматика", en: "Psychosomatics" },
      place: { bg: "Майсторски клас при доц. Анна Штрахова", en: "Master class with Assoc. Prof. Anna Shtrahova" },
    },
  ] as Array<{ title: Localized; place: Localized }>,
  experience: [
    {
      title: { bg: "Психолог", en: "Psychologist" },
      place: { bg: "Комплексен онкологичен център, Шумен", en: "Comprehensive Cancer Centre, Shumen" },
    },
    {
      title: { bg: "Училищен психолог", en: "School psychologist" },
      place: { bg: "ПМГ „Нанчо Попович“, Шумен", en: "Nancho Popovich Mathematics High School, Shumen" },
    },
    {
      title: { bg: "Специализант", en: "Trainee" },
      place: {
        bg: "Психиатрично отделение, УМБАЛ „Св. Марина“, Варна",
        en: "Psychiatric ward, St. Marina University Hospital, Varna",
      },
    },
    {
      title: { bg: "Медицински специалист", en: "Medical professional" },
      place: { bg: "Дългогодишен опит в здравеопазването", en: "Many years of experience in healthcare" },
    },
  ] as Array<{ title: Localized; place: Localized }>,
  memberships: [
    {
      bg: "Дружество на психолозите в България, рег. № 1526",
      en: "Society of Psychologists in Bulgaria, reg. no. 1526",
    },
    {
      bg: "Българска асоциация по психоонкология (БАПО)",
      en: "Bulgarian Association of Psycho-Oncology",
      href: "https://bapo.bg/member/teodora-boyadzhieva/",
    },
  ] as Array<Localized & { href?: string }>,
};
