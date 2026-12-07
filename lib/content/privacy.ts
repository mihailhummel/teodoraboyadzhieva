import type { Localized } from "@/lib/types";

type Section = { title: Localized; paragraphs: Localized<string[]> };

export const privacyUpdated = "2026-12-07";

/** {controller}, {address}, {email}, {phone} are filled from settings when rendering. */
export const privacySections: Section[] = [
  {
    title: { bg: "Кой обработва данните ви", en: "Who processes your data" },
    paragraphs: {
      bg: [
        "Администратор на личните данни е {controller}, психолог, с адрес на кабинета {address}. Можете да се свържете с мен на {email} или на телефон {phone}.",
        "Отнасям се към вашите данни със същата дискретност, с която се отнасям към всичко, споделено в кабинета.",
      ],
      en: [
        "The data controller is {controller}, psychologist, with an office at {address}. You can reach me at {email} or by phone on {phone}.",
        "I treat your data with the same discretion I bring to everything shared in the therapy room.",
      ],
    },
  },
  {
    title: { bg: "Какви данни събирам", en: "What data I collect" },
    paragraphs: {
      bg: [
        "При онлайн записване на час: име, телефон, имейл, избран вид и формат на консултацията, дата и час, причина за посещението и допълнителна информация, ако решите да я споделите.",
        "При изпращане на съобщение през формата за контакт: име, имейл, телефон, ако го посочите, и текста на съобщението.",
        "Причината за посещението може да съдържа данни за здравето ви, които са специална категория лични данни. Обработвам ги само с вашето изрично съгласие и само за целта, за която са предоставени.",
      ],
      en: [
        "When you book online: name, phone, email, the type and format of session you choose, date and time, the reason for your visit and any additional information you decide to share.",
        "When you use the contact form: name, email, phone if provided, and the text of your message.",
        "The reason for your visit may include health information, which is a special category of personal data. I process it only with your explicit consent and only for the purpose for which it was given.",
      ],
    },
  },
  {
    title: { bg: "За какво ги използвам", en: "How I use it" },
    paragraphs: {
      bg: [
        "За да запазя и потвърдя часа ви, да ви изпратя потвърждение и да се свържа с вас при промяна. Основание: стъпки преди сключване на договор по ваше искане (чл. 6, пар. 1, б. „б“ от ОРЗД) и вашето изрично съгласие (чл. 9, пар. 2, б. „а“ от ОРЗД).",
        "За да отговоря на вашето запитване. Основание: вашето съгласие (чл. 6, пар. 1, б. „а“ от ОРЗД).",
        "Не използвам данните ви за реклама, не ги продавам и не ги предоставям на трети лица за техни цели.",
      ],
      en: [
        "To reserve and confirm your appointment, send you a confirmation and contact you if something changes. Legal basis: steps taken at your request before entering into a contract (Art. 6(1)(b) GDPR) and your explicit consent (Art. 9(2)(a) GDPR).",
        "To reply to your enquiry. Legal basis: your consent (Art. 6(1)(a) GDPR).",
        "I do not use your data for advertising, I do not sell it and I do not share it with third parties for their own purposes.",
      ],
    },
  },
  {
    title: { bg: "Кой друг има достъп", en: "Who else has access" },
    paragraphs: {
      bg: [
        "Използвам доверени доставчици, които обработват данни от мое име: Google (Google Календар, за управление на часовете), доставчик на имейл услуги за изпращане на потвърждения и доставчик на хостинг за сайта. Те имат достъп само до необходимото, за да предоставят услугата, и са обвързани с договор и с изискванията на ОРЗД.",
        "Картата на страницата „Контакти“ се зарежда от OpenStreetMap. При зареждането ѝ IP адресът ви става известен на техните сървъри.",
      ],
      en: [
        "I use trusted providers who process data on my behalf: Google (Google Calendar, to manage appointments), an email delivery provider for confirmations and the website hosting provider. They only access what they need to provide the service and are bound by contract and by GDPR.",
        "The map on the Contact page is loaded from OpenStreetMap. When it loads, your IP address becomes known to their servers.",
      ],
    },
  },
  {
    title: { bg: "Колко време пазя данните", en: "How long I keep it" },
    paragraphs: {
      bg: [
        "Данните от записванията пазя до 12 месеца след датата на консултацията, освен ако закон не изисква по-дълъг срок. Съобщенията от формата за контакт пазя до 12 месеца. След това ги изтривам.",
      ],
      en: [
        "Booking data is kept for up to 12 months after the appointment, unless the law requires longer. Contact form messages are kept for up to 12 months. After that they are deleted.",
      ],
    },
  },
  {
    title: { bg: "Вашите права", en: "Your rights" },
    paragraphs: {
      bg: [
        "Имате право на достъп до данните си, на коригиране, на изтриване, на ограничаване на обработването, на преносимост и на възражение. Можете да оттеглите съгласието си по всяко време, без това да засяга законосъобразността на обработването преди оттеглянето.",
        "За да упражните правата си, пишете ми на {email}. Имате право и да подадете жалба до Комисията за защита на личните данни, София 1592, бул. „Проф. Цветан Лазаров“ 2, www.cpdp.bg.",
      ],
      en: [
        "You have the right to access, rectify and erase your data, to restrict processing, to data portability and to object. You can withdraw your consent at any time, without affecting the lawfulness of processing before the withdrawal.",
        "To exercise your rights, write to me at {email}. You may also lodge a complaint with the Bulgarian Commission for Personal Data Protection, 2 Prof. Tsvetan Lazarov Blvd., Sofia 1592, www.cpdp.bg.",
      ],
    },
  },
  {
    title: { bg: "Бисквитки", en: "Cookies" },
    paragraphs: {
      bg: [
        "Сайтът не използва рекламни или проследяващи бисквитки и не следи поведението ви. Използва се само техническа бисквитка за вход в администраторския панел, която не засяга посетителите.",
      ],
      en: [
        "This website does not use advertising or tracking cookies and does not monitor your behaviour. The only cookie is a technical one for signing in to the admin panel, which does not affect visitors.",
      ],
    },
  },
];
