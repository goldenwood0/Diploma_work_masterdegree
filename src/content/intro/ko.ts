import { defineIntro } from './types';

export default defineIntro({
  title: { ru: 'О корейском языке', kk: 'Корей тілі туралы', en: 'About Korean' },
  lead: {
    ru: 'В курсе изучаем стандартный корейский, основанный на речи Сеула. Начинаем с хангыля: в этой азбуке всего 24 основные буквы.',
    kk: 'Курста Сеул сөйлеуіне негізделген стандартты корей тілін үйренеміз. Хангыльдан бастаймыз: бұл әліпбиде бар-жоғы 24 негізгі әріп бар.',
    en: 'This course teaches standard Korean, based on Seoul speech. We start with Hangul: the alphabet has only 24 basic letters.',
  },
  sources: {
    language: { title: 'Wikipedia: Korean language', url: 'https://en.wikipedia.org/wiki/Korean_language', lang: 'en' },
    hangul: { title: 'Wikipedia: Hangul', url: 'https://en.wikipedia.org/wiki/Hangul', lang: 'en' },
    topik: { title: 'Wikipedia: Test of Proficiency in Korean', url: 'https://en.wikipedia.org/wiki/Test_of_Proficiency_in_Korean', lang: 'en' },
  },
  why: [
    {
      title: { ru: 'Азбука, которую учат за несколько дней', kk: 'Бірнеше күнде үйренетін әліпби', en: 'An alphabet you learn in days' },
      text: {
        ru: 'Хангыль — буквы, а не иероглифы. Читать вслух можно уже после первых семи уроков, даже не зная слов.',
        kk: 'Хангыль — иероглиф емес, әріптер. Алғашқы жеті сабақтан кейін-ақ сөздерді білмей тұрып, дауыстап оқуға болады.',
        en: 'Hangul is letters, not characters. After the first seven lessons you can read aloud, even without knowing the words.',
      },
      sources: ['hangul'],
    },
    {
      title: { ru: 'Знакомый порядок для казахоязычных', kk: 'Қазақ тіліндегідей сөз реті', en: 'Familiar order for Kazakh speakers' },
      text: {
        ru: 'Глагол стоит в конце, а роль слова показывает частица после него. 저는 빵을 먹어요 строится так же, как казахское «мен нан жеймін».',
        kk: 'Етістік сөйлем соңында тұрады, ал сөздің қызметін одан кейінгі шылау көрсетеді. 저는 빵을 먹어요 сөйлемі «мен нан жеймін» сияқты құрылады.',
        en: 'The verb comes last, and a particle after a word shows its role. 저는 빵을 먹어요 is built like Kazakh “мен нан жеймін”.',
      },
      sources: ['language'],
    },
    {
      title: { ru: 'Помощь от китайского и японского', kk: 'Қытай және жапон тілдерінің көмегі', en: 'Help from Chinese and Japanese' },
      text: {
        ru: 'От трети до двух третей корейских слов пришли из китайских корней: 학생 — это 学生, «ученик». В карточках таких слов показано китайское слово.',
        kk: 'Корей сөздерінің үштен бірінен үштен екісіне дейін қытай түбірлерінен шыққан: 학생 — бұл 学生, «оқушы». Мұндай сөздердің карточкасында қытай сөзі көрсетіледі.',
        en: 'Between a third and two thirds of Korean words come from Chinese roots: 학생 is 学生, “student”. The cards of such words show the Chinese word.',
      },
      sources: ['language'],
    },
    {
      title: { ru: 'Учёба, работа и экзамен TOPIK', kk: 'Оқу, жұмыс және TOPIK емтиханы', en: 'Study, work and the TOPIK exam' },
      text: {
        ru: 'Уровень подтверждает экзамен TOPIK: в 2025 году на него подали 553 237 заявок. Для уровня 1 нужно 80 баллов из 200, это примерно 800 слов.',
        kk: 'Деңгейді TOPIK емтиханы растайды: 2025 жылы оған 553 237 өтініш берілді. 1-деңгейге 200 балдан 80 балл керек, бұл шамамен 800 сөз.',
        en: 'The TOPIK exam certifies your level: it had 553,237 applicants in 2025. Level 1 takes 80 points out of 200, or about 800 words.',
      },
      sources: ['topik'],
    },
  ],
  history: [
    {
      when: { ru: 'Происхождение', kk: 'Шығу тегі', en: 'Origins' },
      text: {
        ru: 'Корейский вместе с языком острова Чеджу образует отдельную небольшую семью. Ни китайскому, ни японскому он не доказанный родственник.',
        kk: 'Корей тілі Чеджу аралының тілімен бірге жеке шағын тіл семьясын құрайды. Қытай тіліне де, жапон тіліне де туыстығы дәлелденбеген.',
        en: 'Korean and the language of Jeju Island form a small family of their own. No kinship with Chinese or Japanese has been proved.',
      },
      sources: ['language'],
    },
    {
      when: { ru: 'до XV в.', kk: 'XV ғ. дейін', en: 'before the 15th century' },
      text: {
        ru: 'Корейцы пишут китайскими иероглифами, ханча. Их трудно выучить, и грамотными остаются немногие.',
        kk: 'Корейлер қытай иероглифтерімен, ханчамен жазады. Оларды үйрену қиын, сауатты адам аз болады.',
        en: 'Koreans write with Chinese characters, hanja. They are hard to learn, and few people can read.',
      },
      sources: ['hangul'],
    },
    {
      when: { ru: '1443–1446', kk: '1443–1446', en: '1443–1446' },
      text: {
        ru: 'Король Седжон создаёт хангыль и обнародует его в 1446 году. Пять основных согласных повторяют форму органов речи: ㄴ — язык у нёба, ㅁ — рот, ㅇ — горло.',
        kk: 'Седжон патша хангыльді жасап, 1446 жылы жариялайды. Бес негізгі дауыссыз сөйлеу мүшелерінің пішінін қайталайды: ㄴ — таңдайға тиген тіл, ㅁ — ауыз, ㅇ — көмей.',
        en: 'King Sejong creates Hangul and proclaims it in 1446. Five basic consonants copy the shape of the speech organs: ㄴ is the tongue at the palate, ㅁ the mouth, ㅇ the throat.',
      },
      sources: ['hangul'],
    },
    {
      when: { ru: '1894', kk: '1894', en: '1894' },
      text: {
        ru: 'Указ делает хангыль основным письмом официальных документов.',
        kk: 'Жарлық хангыльді ресми құжаттардың негізгі жазуы етеді.',
        en: 'A decree makes Hangul the preferred script of official documents.',
      },
      sources: ['hangul'],
    },
    {
      when: { ru: '1933', kk: '1933', en: '1933' },
      text: {
        ru: 'Единая орфография: слово пишут одинаково, даже когда его звук меняется. Поэтому в курсе есть отдельный раздел о звуках.',
        kk: 'Бірыңғай емле: дыбысы өзгерсе де, сөз бірдей жазылады. Сондықтан курста дыбыстар туралы бөлек бөлім бар.',
        en: 'A unified orthography: a word keeps its spelling even when its sound changes. That is why the course has a unit about sounds.',
      },
      sources: ['hangul'],
    },
    {
      when: { ru: 'сегодня', kk: 'бүгін', en: 'today' },
      text: {
        ru: 'Корейский родной примерно для 81 миллиона человек.',
        kk: 'Корей тілі шамамен 81 миллион адамның ана тілі.',
        en: 'About 81 million people speak Korean as their first language.',
      },
      sources: ['language'],
    },
  ],
  pitch: {
    title: { ru: 'Тонов нет, вопрос делает мелодия', kk: 'Тон жоқ, сұрақты әуен жасайды', en: 'No tones: melody makes a question' },
    text: {
      ru: 'В отличие от китайского, высота голоса не меняет значение слова. Зато она меняет смысл фразы: одни и те же слова становятся ответом или вопросом.',
      kk: 'Қытай тілінен айырмашылығы — дауыс биіктігі сөздің мағынасын өзгертпейді. Бірақ сөйлемнің мәнін өзгертеді: бірдей сөздер жауап та, сұрақ та бола алады.',
      en: 'Unlike Chinese, pitch does not change the meaning of a word. It changes the sentence: the same words become an answer or a question.',
    },
    words: [
      { name: { ru: 'Ответ', kk: 'Жауап', en: 'Answer' }, hint: { ru: 'в конце голос опускается', kk: 'соңында дауыс төмендейді', en: 'the voice falls at the end' }, contour: [3, 3, 1], written: '가요.', reading: 'gayo', meaning: { ru: 'Иду.', kk: 'Барамын.', en: 'I am going.' } },
      { name: { ru: 'Вопрос', kk: 'Сұрақ', en: 'Question' }, hint: { ru: 'в конце голос поднимается', kk: 'соңында дауыс көтеріледі', en: 'the voice rises at the end' }, contour: [2, 2, 5], written: '가요?', reading: 'gayo?', meaning: { ru: 'Идёте?', kk: 'Барасыз ба?', en: 'Are you going?' } },
    ],
    notes: [
      {
        ru: 'Порядок слов в вопросе не меняется, вопросительная частица вроде «ма» или «か» не нужна.',
        kk: 'Сұрақта сөз реті өзгермейді, «ма» немесе か сияқты сұраулық шылау керек емес.',
        en: 'Word order stays the same in a question, and no question particle like Chinese 吗 or Japanese か is needed.',
      },
    ],
    sources: ['language'],
  },
  features: [
    {
      title: { ru: 'Буквы складываются в квадрат', kk: 'Әріптер шаршыға жиналады', en: 'Letters are packed into squares' },
      text: {
        ru: 'Каждый слог пишут одним квадратом: согласная, гласная и, если есть, согласная внизу. 한 — это ㅎ, ㅏ и ㄴ.',
        kk: 'Әр буын бір шаршы болып жазылады: дауыссыз, дауысты және, бар болса, төменгі дауыссыз. 한 — бұл ㅎ, ㅏ және ㄴ.',
        en: 'Each syllable is one square: a consonant, a vowel and sometimes a consonant below. 한 is ㅎ, ㅏ and ㄴ.',
      },
      examples: [{ written: '한국', reading: 'hanguk', meaning: { ru: 'Корея: ㅎㅏㄴ + ㄱㅜㄱ', kk: 'Корея: ㅎㅏㄴ + ㄱㅜㄱ', en: 'Korea: ㅎㅏㄴ + ㄱㅜㄱ' } }],
      sources: ['hangul'],
    },
    {
      title: { ru: 'Звуки меняются на стыке', kk: 'Дыбыстар түйіскенде өзгереді', en: 'Sounds change when they meet' },
      text: {
        ru: 'Пишут одно, а звучит другое: соседние звуки подстраиваются друг под друга. Правил немного, и у каждого есть свой урок.',
        kk: 'Жазылуы бір басқа, айтылуы бір басқа: көрші дыбыстар бір-біріне бейімделеді. Ереже көп емес, әрқайсысының өз сабағы бар.',
        en: 'Spelling and sound differ, because neighbouring sounds adapt to each other. There are few rules, and each has its own lesson.',
      },
      examples: [
        { written: '국물', reading: '[궁물] gungmul', meaning: { ru: 'бульон: ㄱ перед ㅁ звучит как [ң]', kk: 'сорпа: ㅁ алдында ㄱ [ң] болып естіледі', en: 'broth: ㄱ before ㅁ sounds like “ng”' } },
        { written: '같이', reading: '[가치] gachi', meaning: { ru: 'вместе: ㅌ + 이 звучит как «чхи»', kk: 'бірге: ㅌ + 이 «чхи» болып естіледі', en: 'together: ㅌ + 이 sounds like “chi”' } },
      ],
    },
    {
      title: { ru: 'Вежливость встроена в глагол', kk: 'Сыпайылық етістікте тұр', en: 'Politeness is built into the verb' },
      text: {
        ru: 'Окончание глагола показывает, с кем вы говорите. Курс учит вежливому стилю -요: он подходит почти в любой ситуации.',
        kk: 'Етістіктің жалғауы кіммен сөйлесіп тұрғаныңызды көрсетеді. Курс сыпайы -요 стилін үйретеді: ол кез келген жағдайға дерлік жарайды.',
        en: 'The verb ending shows who you are talking to. The course teaches the polite -요 style, which fits almost any situation.',
      },
      examples: [
        { written: '감사합니다.', reading: 'gamsahamnida', meaning: { ru: 'Спасибо (официально).', kk: 'Рахмет (ресми).', en: 'Thank you (formal).' } },
        { written: '고마워요.', reading: 'gomawoyo', meaning: { ru: 'Спасибо (вежливо).', kk: 'Рахмет (сыпайы).', en: 'Thank you (polite).' } },
        { written: '고마워.', reading: 'gomawo', meaning: { ru: 'Спасибо (другу).', kk: 'Рахмет (досқа).', en: 'Thanks (to a friend).' } },
      ],
      sources: ['language'],
    },
    {
      title: { ru: 'Два набора чисел', kk: 'Сандардың екі жиынтығы', en: 'Two sets of numbers' },
      text: {
        ru: 'Корейские числа считают предметы и часы, числа из китайского — деньги, даты и минуты. В одном времени встречаются оба.',
        kk: 'Төл корей сандарымен зат пен сағат саналады, қытайдан келген сандармен — ақша, күн және минут. Бір уақытта екеуі де кездеседі.',
        en: 'Native numbers count things and hours; numbers from Chinese count money, dates and minutes. One time of day uses both.',
      },
      examples: [{ written: '세 시 삼십 분', reading: 'se si samsip bun', meaning: { ru: '3:30: 세 — корейское «три», 삼십 — «тридцать» из китайского', kk: '3:30: 세 — төл «үш», 삼십 — қытайдан келген «отыз»', en: '3:30: 세 is native “three”, 삼십 is “thirty” from Chinese' } }],
    },
  ],
});
