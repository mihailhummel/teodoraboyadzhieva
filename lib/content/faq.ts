import type { Localized, Settings } from "@/lib/types";

export type FaqItem = { q: Localized; a: Localized };

/** Answers may contain {individual} and {couple} placeholders, filled from settings. */
export const faq: FaqItem[] = [
  {
    q: { bg: "Как протича първата среща?", en: "What happens in the first session?" },
    a: {
      bg: "Първата среща е запознанство. Разказвате какво ви води, а аз задавам въпроси, за да разбера ситуацията. Заедно определяме целта и обсъждаме подходящия формат и честота на срещите. Не е нужно да се подготвяте предварително.",
      en: "The first session is a chance to get to know each other. You tell me what brings you, and I ask questions to understand the situation. Together we set a goal and agree on the format and frequency of our meetings. You do not need to prepare anything.",
    },
  },
  {
    q: { bg: "Колко продължава една сесия?", en: "How long is a session?" },
    a: {
      bg: "Индивидуалната сесия продължава {individual} минути. Срещите с двойки и семейства са {couple} минути, защото в разговора участват повече хора.",
      en: "An individual session lasts {individual} minutes. Sessions with couples and families last {couple} minutes, because more people take part in the conversation.",
    },
  },
  {
    q: { bg: "Колко срещи ще ми трябват?", en: "How many sessions will I need?" },
    a: {
      bg: "Зависи от целта. Консултирането по конкретен проблем често отнема няколко седмици, а психотерапията, която търси по-дълбока промяна, може да продължи месеци. Обсъждаме това открито и можете да прекратите по всяко време.",
      en: "It depends on your goal. Counselling on a specific issue often takes a few weeks, while psychotherapy aimed at deeper change may last months. We discuss this openly, and you can stop at any time.",
    },
  },
  {
    q: { bg: "Конфиденциално ли е всичко, което споделя?", en: "Is everything I share confidential?" },
    a: {
      bg: "Да. Всичко, което споделите, остава между нас. Работя според етичния кодекс на Дружеството на психолозите в България. Изключения има само в случаите, предвидени в закона, когато е застрашен животът или здравето на човек.",
      en: "Yes. Everything you share stays between us. I follow the ethics code of the Society of Psychologists in Bulgaria. The only exceptions are those required by law, when someone's life or health is at risk.",
    },
  },
  {
    q: { bg: "Нужно ли е направление от лекар?", en: "Do I need a referral from a doctor?" },
    a: {
      bg: "Не. Можете да запазите час директно през сайта или по телефона, без направление.",
      en: "No. You can book directly on the website or by phone, without a referral.",
    },
  },
  {
    q: { bg: "Каква е разликата между психолог и психиатър?", en: "What is the difference between a psychologist and a psychiatrist?" },
    a: {
      bg: "Психиатърът е лекар, който поставя медицинска диагноза и може да изписва лекарства. Психологът и психотерапевтът работят чрез разговор и психотерапевтични методи, без медикаменти. Когато е нужно, двата подхода се съчетават и ще ви насоча към подходящ специалист.",
      en: "A psychiatrist is a medical doctor who diagnoses and can prescribe medication. A psychologist and psychotherapist work through conversation and therapeutic methods, without medication. When needed, the two approaches are combined, and I will refer you to the right specialist.",
    },
  },
  {
    q: { bg: "Как протича онлайн консултацията?", en: "How does an online session work?" },
    a: {
      bg: "При записване избирате „Онлайн“. Преди срещата получавате връзка за видео разговор. Нужни са ви стабилен интернет, слушалки и тихо място. Цената е същата като за среща в кабинета.",
      en: "When booking, choose \"Online\". Before the session you receive a link for a video call. You need a stable connection, headphones and a quiet place. The price is the same as an office session.",
    },
  },
  {
    q: { bg: "Работите ли с деца и тийнейджъри?", en: "Do you work with children and teenagers?" },
    a: {
      bg: "Да. Обикновено първата среща е с родителите или с родителя и детето заедно. С по-малките деца работим чрез игра и рисуване, а с тийнейджърите чрез разговор.",
      en: "Yes. The first meeting is usually with the parents, or with the parent and child together. With younger children we work through play and drawing, and with teenagers through conversation.",
    },
  },
  {
    q: { bg: "Как да отменя или преместя час?", en: "How do I cancel or move an appointment?" },
    a: {
      bg: "Обадете се или пишете възможно най-рано, за да може часът да бъде предложен на друг човек, който чака.",
      en: "Call or write as early as possible, so the time can be offered to someone else who is waiting.",
    },
  },
];

export function fillFaq(item: FaqItem, settings: Settings): FaqItem {
  const individual = settings.prices.find((p) => p.id === "individual")?.durationMin ?? 60;
  const couple = settings.prices.find((p) => p.id === "couple")?.durationMin ?? 90;
  const fill = (s: string) => s.replace("{individual}", String(individual)).replace("{couple}", String(couple));
  return { q: item.q, a: { bg: fill(item.a.bg), en: fill(item.a.en) } };
}
