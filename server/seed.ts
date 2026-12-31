import { PrismaClient, type Prisma } from "@prisma/client"
import { seedQuizzes } from './seed-quizzes.js'

const db = new PrismaClient()
const l = (ru: string, kk: string, en: string) => ({ ru, kk, en })
const word = (
  hanzi: string,
  pinyin: string,
  ru: string,
  kk: string,
  en: string,
) => ({ hanzi, pinyin, translation: l(ru, kk, en) })
const vocabulary = (words: ReturnType<typeof word>[]) => ({
  kind: "vocabulary",
  content: { title: l("Новые слова", "Жаңа сөздер", "New words"), words },
})
const reading = (
  title: ReturnType<typeof l>,
  text: ReturnType<typeof l>,
  hanzi: string,
  pinyin: string,
  translation: ReturnType<typeof l>,
) => ({ kind: "reading", content: { title, text, hanzi, pinyin, translation } })

const lessons = [
  {
    slug: "hsk1-greetings",
    title: l("Приветствие", "Сәлемдесу", "Greetings"),
    blocks: [
      vocabulary([
        word("你", "nǐ", "ты", "сен", "you"),
        word("好", "hǎo", "хороший; хорошо", "жақсы", "good; well"),
        word(
          "你好",
          "nǐ hǎo",
          "здравствуйте; привет",
          "сәлеметсіз бе; сәлем",
          "hello",
        ),
      ]),
      reading(
        l("Тоны в приветствии", "Сәлемдесудегі тондар", "Tones in a greeting"),
        l(
          "В китайском языке тон различает значения слов. В сочетании двух третьих тонов первый произносится как второй: nǐ hǎo звучит как ní hǎo. В учебной записи сохраняем исходные тоны.",
          "Қытай тілінде тон сөздердің мағынасын ажыратады. Екі үшінші тон қатар келсе, біріншісі екінші тон сияқты айтылады: nǐ hǎo — ní hǎo болып естіледі. Оқу жазбасында бастапқы тондар сақталады.",
          "Tone distinguishes word meanings in Chinese. When two third tones occur together, the first is pronounced like a second tone: nǐ hǎo sounds like ní hǎo. Learning materials retain the underlying tone marks.",
        ),
        "你好！",
        "Nǐ hǎo!",
        l("Здравствуйте!", "Сәлеметсіз бе!", "Hello!"),
      ),
      {
        kind: "audio",
        content: {
          title: l(
            "Послушайте приветствие",
            "Сәлемдесуді тыңдаңыз",
            "Listen to the greeting",
          ),
          hanzi: "你好",
          pinyin: "Nǐ hǎo",
          translation: l("Здравствуйте", "Сәлеметсіз бе", "Hello"),
          audioUrl:
            "https://upload.wikimedia.org/wikipedia/commons/7/7d/Zh_n%C7%90_h%C7%8Eo.ogg",
          sourceUrl:
            "https://commons.wikimedia.org/wiki/File:Zh_n%C7%90_h%C7%8Eo.ogg",
          author: "Sjors Provoost",
          license: "CC BY-SA 3.0",
          licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
        },
      },
    ],
  },
  {
    slug: "hsk1-my-name",
    title: l("Меня зовут…", "Менің атым…", "My name is…"),
    blocks: [
      vocabulary([
        word("我", "wǒ", "я", "мен", "I; me"),
        word("叫", "jiào", "зваться", "аталу", "to be called"),
        word("名字", "míngzi", "имя", "есім", "name"),
      ]),
      reading(
        l("Представьтесь", "Өзіңізді таныстырыңыз", "Introduce yourself"),
        l(
          "Поставьте имя после 我叫. Для этого предложения не нужно добавлять 是.",
          "Есімді 我叫 сөзінен кейін қойыңыз. Бұл сөйлемге 是 қосудың қажеті жоқ.",
          "Put a name after 我叫. You do not need to add 是 in this sentence.",
        ),
        "我叫安娜。",
        "Wǒ jiào Ānnà.",
        l("Меня зовут Анна.", "Менің атым Анна.", "My name is Anna."),
      ),
      reading(
        l("Мини-диалог", "Қысқа диалог", "Short dialogue"),
        l(
          "Прочитайте реплики вслух и замените имя своим.",
          "Сөйлемдерді дауыстап оқып, есімді өз есіміңізге ауыстырыңыз.",
          "Read aloud and replace the name with your own.",
        ),
        "A：你好！\nB：你好！我叫安娜。",
        "A: Nǐ hǎo!\nB: Nǐ hǎo! Wǒ jiào Ānnà.",
        l(
          "А: Здравствуйте!\nБ: Здравствуйте! Меня зовут Анна.",
          "А: Сәлеметсіз бе!\nБ: Сәлеметсіз бе! Менің атым Анна.",
          "A: Hello!\nB: Hello! My name is Anna.",
        ),
      ),
    ],
  },
  {
    slug: "hsk1-your-name",
    title: l("Как вас зовут?", "Атыңыз кім?", "What is your name?"),
    blocks: [
      vocabulary([
        word("什么", "shénme", "что; какой", "не; қандай", "what"),
        word("名字", "míngzi", "имя", "есім", "name"),
      ]),
      reading(
        l("Вопрос с 什么", "什么 арқылы сұрақ", "Questions with 什么"),
        l(
          "什么 ставится на место неизвестной информации. В вопросе 你叫什么名字？частица 吗 не нужна.",
          "什么 белгісіз ақпараттың орнына қойылады. 你叫什么名字？сұрағында 吗 шылауы қажет емес.",
          "什么 takes the place of the unknown information. The question 你叫什么名字？does not need 吗.",
        ),
        "你叫什么名字？",
        "Nǐ jiào shénme míngzi?",
        l("Как вас зовут?", "Атыңыз кім?", "What is your name?"),
      ),
      reading(
        l("Знакомство", "Танысу", "Meeting someone"),
        l(
          "Прочитайте вопрос и ответ. Затем ответьте своим именем.",
          "Сұрақ пен жауапты оқыңыз. Содан кейін өз есіміңізбен жауап беріңіз.",
          "Read the question and answer, then answer with your own name.",
        ),
        "A：你叫什么名字？\nB：我叫安娜。",
        "A: Nǐ jiào shénme míngzi?\nB: Wǒ jiào Ānnà.",
        l(
          "А: Как вас зовут?\nБ: Меня зовут Анна.",
          "А: Атыңыз кім?\nБ: Менің атым Анна.",
          "A: What is your name?\nB: My name is Anna.",
        ),
      ),
    ],
  },
  {
    slug: "hsk1-courtesy",
    title: l("Вежливые слова", "Сыпайы сөздер", "Polite expressions"),
    blocks: [
      vocabulary([
        word("谢谢", "xièxie", "спасибо", "рақмет", "thank you"),
        word(
          "不客气",
          "bú kèqi",
          "пожалуйста (ответ на благодарность)",
          "оқасы жоқ (алғысқа жауап)",
          "you are welcome",
        ),
        word("再见", "zàijiàn", "до свидания", "сау болыңыз", "goodbye"),
      ]),
      reading(
        l("Ответ на благодарность", "Алғысқа жауап", "Responding to thanks"),
        l(
          "На 谢谢 можно ответить 不客气. Перед четвёртым тоном 不 произносится вторым тоном: bú.",
          "谢谢 дегенге 不客气 деп жауап беруге болады. Төртінші тонның алдында 不 екінші тонмен айтылады: bú.",
          "You can respond to 谢谢 with 不客气. Before a fourth tone, 不 is pronounced with a second tone: bú.",
        ),
        "A：谢谢！\nB：不客气！",
        "A: Xièxie!\nB: Bú kèqi!",
        l(
          "А: Спасибо!\nБ: Пожалуйста!",
          "А: Рақмет!\nБ: Оқасы жоқ!",
          "A: Thank you!\nB: You are welcome!",
        ),
      ),
      reading(
        l("Прощание", "Қоштасу", "Saying goodbye"),
        l(
          "Завершите разговор словом 再见. Вспомните, как поздороваться и представиться.",
          "Әңгімені 再见 сөзімен аяқтаңыз. Сәлемдесу мен өзіңізді таныстыруды еске түсіріңіз.",
          "End the conversation with 再见. Recall how to greet someone and introduce yourself.",
        ),
        "再见！",
        "Zàijiàn!",
        l("До свидания!", "Сау болыңыз!", "Goodbye!"),
      ),
    ],
  },
]

try {
  // Additive seed: rerunning never overwrites edited lessons or learner progress.
  await db.$transaction(async (tx) => {
    await tx.curriculum.upsert({
      where: { id: "hsk-pilot" },
      update: {},
      create: {
        id: "hsk-pilot",
        title: l("Китайский язык · HSK", "Қытай тілі · HSK", "Chinese · HSK"),
      },
    })
    for (let number = 1; number <= 6; number++)
      await tx.courseLevel.upsert({
        where: { id: `hsk-${number}` },
        update: {},
        create: { id: `hsk-${number}`, curriculumId: "hsk-pilot", number },
      })
    await tx.courseUnit.upsert({
      where: { id: "hsk1-meeting" },
      update: {},
      create: {
        id: "hsk1-meeting",
        levelId: "hsk-1",
        position: 0,
        title: l("Первое знакомство", "Алғашқы танысу", "First introductions"),
      },
    })
    // Lessons above HSK 1 are loaded from docs/hskN-content; the seed only creates their units.
    const units = [
      { number: 2, title: l("Повседневная жизнь", "Күнделікті өмір", "Everyday life") },
      { number: 3, title: l("Город, учёба и люди", "Қала, оқу және адамдар", "City, study and people") },
      { number: 4, title: l("Жизнь, работа и мир вокруг", "Өмір, жұмыс және айнала", "Life, work and the world") },
      { number: 5, title: l("Мир, работа и мысли", "Әлем, жұмыс және ойлар", "World, work and ideas") },
      { number: 6, title: l("Общество, культура и свободная речь", "Қоғам, мәдениет және еркін сөйлеу", "Society, culture and fluent speech") },
    ]
    for (const { number, title } of units)
      await tx.courseUnit.upsert({
        where: { id: `hsk${number}-main` },
        update: {},
        create: { id: `hsk${number}-main`, levelId: `hsk-${number}`, position: 0, title },
      })
    // HSK 3.0 only: the level 1 words that the 2015 lessons do not teach (docs/hsk30-content).
    await tx.courseUnit.upsert({
      where: { id: "hsk30-level1" },
      update: {},
      create: {
        id: "hsk30-level1",
        levelId: "hsk-1",
        position: 1,
        program: "hsk3",
        title: l("Новые слова HSK 3.0", "HSK 3.0 жаңа сөздері", "New words of HSK 3.0"),
      },
    })
    let prerequisiteId: string | null = null
    for (const [position, lesson] of lessons.entries()) {
      const stored: { id: string } = await tx.lesson.upsert({
        where: { slug: lesson.slug },
        update: {},
        create: {
          slug: lesson.slug,
          title: lesson.title,
          unitId: "hsk1-meeting",
          position,
          published: true,
          prerequisiteId,
          blocks: {
            create: lesson.blocks.map((block, index) => ({
              position: index,
              kind: block.kind,
              content: block.content as Prisma.InputJsonValue,
            })),
          },
        },
      })
      prerequisiteId = stored.id
    }
    await seedQuizzes(tx)
    // Japanese: levels and units only; lessons are loaded from docs/ja-content.
    // Level 0 is kana, levels 1–5 are JLPT N5–N1 (server/course-language.ts).
    await tx.curriculum.upsert({
      where: { id: "jlpt" },
      update: {},
      create: { id: "jlpt", language: "ja", title: l("Японский язык · JLPT", "Жапон тілі · JLPT", "Japanese · JLPT") },
    })
    for (let number = 0; number <= 5; number++) {
      const id = number === 0 ? "jlpt-kana" : `jlpt-n${6 - number}`
      await tx.courseLevel.upsert({ where: { id }, update: {}, create: { id, curriculumId: "jlpt", number } })
    }
    const japaneseUnits = [
      { id: "ja-hiragana", levelId: "jlpt-kana", position: 0, title: l("Хирагана", "Хирагана", "Hiragana") },
      { id: "ja-katakana", levelId: "jlpt-kana", position: 1, title: l("Катакана", "Катакана", "Katakana") },
      { id: "ja-sounds", levelId: "jlpt-kana", position: 2, title: l("Звуки и правила чтения", "Дыбыстар және оқу ережелері", "Sounds and reading rules") },
      { id: "ja-n5-first", levelId: "jlpt-n5", position: 0, title: l("Первые разговоры", "Алғашқы әңгімелер", "First conversations") },
      { id: "ja-n5-second", levelId: "jlpt-n5", position: 1, title: l("Прошлое, места, желания", "Өткен шақ, орындар, қалаулар", "The past, places, wishes") },
      { id: "ja-n5-third", levelId: "jlpt-n5", position: 2, title: l("Формы глагола", "Етістік түрлері", "Verb forms") },
      { id: "ja-n5-words", levelId: "jlpt-n5", position: 3, title: l("Слова N5 по темам", "Тақырыптар бойынша N5 сөздері", "N5 words by theme") },
      { id: "ja-n5-exam", levelId: "jlpt-n5", position: 4, title: l("Тренировка экзамена JLPT N5", "JLPT N5 емтиханына жаттығу", "JLPT N5 exam practice") },
      { id: "ja-n4-first", levelId: "jlpt-n4", position: 0, title: l("Умения, планы, результаты", "Қабілет, жоспар, нәтиже", "Abilities, plans, results") },
      { id: "ja-n4-second", levelId: "jlpt-n4", position: 1, title: l("Условия, просьбы, цели", "Шарт, өтініш, мақсат", "Conditions, requests, goals") },
      { id: "ja-n4-third", levelId: "jlpt-n4", position: 2, title: l("Залоги, впечатления, вежливая речь", "Етіс, әсер, сыпайы сөйлеу", "Voices, impressions, polite language") },
      { id: "ja-n4-words", levelId: "jlpt-n4", position: 3, title: l("Слова N4 по темам", "Тақырыптар бойынша N4 сөздері", "N4 words by theme") },
      { id: "ja-n4-exam", levelId: "jlpt-n4", position: 4, title: l("Тренировка экзамена JLPT N4", "JLPT N4 емтиханына жаттығу", "JLPT N4 exam practice") },
      { id: "ja-n3-first", levelId: "jlpt-n3", position: 0, title: l("Мнения, новости, причины", "Пікір, жаңалық, себеп", "Opinions, news, reasons") },
      { id: "ja-n3-second", levelId: "jlpt-n3", position: 1, title: l("Сравнения, выводы, советы", "Салыстыру, қорытынды, кеңес", "Comparisons, conclusions, advice") },
      { id: "ja-n3-third", levelId: "jlpt-n3", position: 2, title: l("Живая речь и язык статей", "Ауызекі сөйлеу және мақала тілі", "Casual speech and written style") },
      { id: "ja-n3-words", levelId: "jlpt-n3", position: 3, title: l("Слова N3 по темам", "Тақырыптар бойынша N3 сөздері", "N3 words by theme") },
      { id: "ja-n3-exam", levelId: "jlpt-n3", position: 4, title: l("Тренировка экзамена JLPT N3", "JLPT N3 емтиханына жаттығу", "JLPT N3 exam practice") },
      { id: "ja-n2-first", levelId: "jlpt-n2", position: 0, title: l("Основания, перемены, споры", "Негіз, өзгеріс, дау", "Basis, change, disputes") },
      { id: "ja-n2-second", levelId: "jlpt-n2", position: 1, title: l("Причины, долг, уступки", "Себеп, міндет, қарсылық", "Reasons, obligation, concession") },
      { id: "ja-n2-third", levelId: "jlpt-n2", position: 2, title: l("Условия, деловой и научный язык", "Шарт, іскери және ғылыми тіл", "Conditions, business and academic language") },
      { id: "ja-n2-words", levelId: "jlpt-n2", position: 3, title: l("Слова N2 по темам", "Тақырыптар бойынша N2 сөздері", "N2 words by theme") },
      { id: "ja-n2-exam", levelId: "jlpt-n2", position: 4, title: l("Тренировка экзамена JLPT N2", "JLPT N2 емтиханына жаттығу", "JLPT N2 exam practice") },
      { id: "ja-n1-first", levelId: "jlpt-n1", position: 0, title: l("Мгновение, пределы, опора", "Сәт, шек, негіз", "The moment, limits, basis") },
      { id: "ja-n1-second", levelId: "jlpt-n1", position: 1, title: l("Уступка, запрет, сильные чувства", "Қарсылық, тыйым, күшті сезім", "Concession, bans, strong feelings") },
      { id: "ja-n1-third", levelId: "jlpt-n1", position: 2, title: l("Цель, официальный и книжный язык", "Мақсат, ресми және кітаби тіл", "Purpose, formal and written language") },
      { id: "ja-n1-words", levelId: "jlpt-n1", position: 3, title: l("Слова N1 по темам", "Тақырыптар бойынша N1 сөздері", "N1 words by theme") },
      { id: "ja-n1-exam", levelId: "jlpt-n1", position: 4, title: l("Тренировка экзамена JLPT N1", "JLPT N1 емтиханына жаттығу", "JLPT N1 exam practice") },
    ]
    for (const unit of japaneseUnits)
      await tx.courseUnit.upsert({ where: { id: unit.id }, update: {}, create: unit })
    // Korean: lessons are loaded from docs/ko-content. Level 0 is Hangul, levels 1–6 are TOPIK 1–6.
    await tx.curriculum.upsert({
      where: { id: "topik" },
      update: {},
      create: { id: "topik", language: "ko", title: l("Корейский язык · TOPIK", "Корей тілі · TOPIK", "Korean · TOPIK") },
    })
    for (let number = 0; number <= 6; number++) {
      const id = number === 0 ? "topik-hangul" : `topik-${number}`
      await tx.courseLevel.upsert({ where: { id }, update: {}, create: { id, curriculumId: "topik", number } })
    }
    const koreanUnits = [
      { id: "ko-hangul", levelId: "topik-hangul", position: 0, title: l("Хангыль: буквы и слоги", "Хангыль: әріптер мен буындар", "Hangul: letters and syllables") },
      { id: "ko-sounds", levelId: "topik-hangul", position: 1, title: l("Как меняются звуки", "Дыбыстар қалай өзгереді", "How sounds change") },
      { id: "ko-t1-first", levelId: "topik-1", position: 0, title: l("Первые разговоры", "Алғашқы әңгімелер", "First conversations") },
      { id: "ko-t1-second", levelId: "topik-1", position: 1, title: l("Прошлое, качества, желания", "Өткен шақ, сипат, тілек", "The past, qualities, wishes") },
      { id: "ko-t1-third", levelId: "topik-1", position: 2, title: l("Планы, причины, правила", "Жоспар, себеп, ереже", "Plans, reasons, rules") },
      { id: "ko-t1-words", levelId: "topik-1", position: 3, title: l("Слова TOPIK 1 по темам", "Тақырыптар бойынша TOPIK 1 сөздері", "TOPIK 1 words by theme") },
      { id: "ko-t1-exam", levelId: "topik-1", position: 4, title: l("Тренировка экзамена TOPIK I", "TOPIK I емтиханына жаттығу", "TOPIK I exam practice") },
    ]
    for (const unit of koreanUnits)
      await tx.courseUnit.upsert({ where: { id: unit.id }, update: {}, create: unit })
  })
  console.log(
    "Pilot curriculum ready: HSK 1–6 with four lessons and a module test, Japanese and Korean levels and units. Editorial review pending.",
  )
} finally {
  await db.$disconnect()
}
