// Chinese course, level 0: pinyin and tones, four lessons and a test that opens the lessons with words (server/alphabet.ts).
// Offline content only: writes docs/zh-content/pinyin.json; never touches the database.
// DRAFT: needs a teacher's review of pinyin and ru/kk/en (Kazakh was not written by a native speaker).
// A card is a letter with a syllable; the sound is a native recording of a word read exactly so (src/content/voices/zh.json).
// Usage (after server:build): node scripts/zh-pinyin.mjs
import { readFileSync } from 'node:fs';
import { choice, l, match, quiz, reading, writeModule } from './lesson-kit.mjs';

const voices = JSON.parse(readFileSync('src/content/voices/zh.json', 'utf8'));
const file = syllable => {
  const key = Object.keys(voices).find(name => name.split('|')[1] === syllable && [...name.split('|')[0]].length === 1);
  if (!key) throw new Error(`No recording of ${syllable}`);
  return voices[key];
};
const letters = (title, rows) => ({ kind: 'vocabulary', content: { title: l(...title), words: rows.map(([sign, syllable, ...text]) => { file(syllable); return { hanzi: sign, pinyin: syllable, translation: l(...text) }; }) } });
/** Rows of syllables; every one is a button with a recording. */
const table = (title, text, rows, caption) => { rows.join(' ').split(' ').forEach(file); return reading(l(...title), l(...text), rows.join('\n'), rows.join('\n'), l(...caption)); };

// Tasks. The first option is the right one; its place depends on the number of the task.
const task = (slug, n, skill, prompt, options, note, audio) => {
  const list = options.map((text, i) => [`o${i}`, typeof text === 'string' ? text : l(...text)]), shift = (n * 7 + slug.length) % list.length;
  return { ...choice(`${slug}-${n}`, 'study', skill, l(...prompt), [...list.slice(shift), ...list.slice(0, shift)], 'o0', l(...note)), ...(audio ? { audioUrl: `/audio/words/zh/${file(audio)}.mp3` } : {}) };
};
const hear = (syllable, ...wrong) => (slug, n) => task(slug, n, 'listening', ['Что вы услышали?', 'Не естідіңіз?', 'What did you hear?'], [syllable, ...wrong], [syllable, syllable, syllable], syllable);
const pick = (prompt, options, note) => (slug, n) => task(slug, n, 'reading', prompt, options, note);
const pairs = (prompt, rows, note) => (slug, n) => match(`${slug}-${n}`, 'study', l(...prompt), rows.map(([sign, ...text]) => [sign, l(...text)]), l(...note));
const tasks = (slug, list) => quiz(list.map((make, i) => make(slug, i + 1)));
const lesson = (slug, title, blocks, list) => ({ slug, draft: { title: l(...title), minutes: 15, blocks, quiz: tasks(slug, list) } });

const lessons = [
  lesson('zh-pinyin-tones', ['Четыре тона', 'Төрт тон', 'The four tones'], [
    table(['Один слог — четыре мелодии', 'Бір буын — төрт әуен', 'One syllable, four melodies'],
      ['В китайском нет алфавита: слова пишут иероглифами. Чтобы знать, как они звучат, звуки записывают латинскими буквами. Эта запись называется пиньинь, с неё мы и начнём.\n\nУ каждого слога есть тон — мелодия голоса. Значок над гласной показывает, куда движется голос. Нажмите на слоги и послушайте.',
        'Қытай тілінде әліпби жоқ: сөздер иероглифпен жазылады. Олардың қалай айтылатынын білу үшін дыбыстарды латын әріптерімен жазады. Бұл жазу пиньинь деп аталады, біз содан бастаймыз.\n\nӘр буынның тоны — дауыс әуені бар. Дауысты үстіндегі белгі дауыстың қайда қозғалатынын көрсетеді. Буындарды басып, тыңдаңыз.',
        'Chinese has no alphabet: words are written in characters. To show how they sound, people write the sounds in Latin letters. This is called pinyin, and we start with it.\n\nEvery syllable has a tone, a melody of the voice. The mark above the vowel shows how the voice moves. Tap the syllables and listen.'],
      ['tāng táng tǎng tàng'], ['tāng — суп, táng — сахар, tǎng — лежать, tàng — раз (о поездке)', 'tāng — сорпа, táng — қант, tǎng — жату, tàng — рет (сапар туралы)', 'tāng is soup, táng is sugar, tǎng is to lie down, tàng is a trip']),
    letters(['Значки тонов', 'Тон белгілері', 'Tone marks'], [
      ['ā', 'tāng', '1-й тон: высокий и ровный', '1-тон: жоғары әрі бірқалыпты', 'tone 1: high and level'],
      ['á', 'táng', '2-й тон: вверх, как в вопросе «да?»', '2-тон: жоғары көтеріледі, «иә?» деп сұрағандай', 'tone 2: rising, as in “what?”'],
      ['ǎ', 'tǎng', '3-й тон: низко, вниз и чуть вверх', '3-тон: төмен, түсіп, сәл көтеріледі', 'tone 3: low, dips and rises a little'],
      ['à', 'tàng', '4-й тон: резко вниз, как приказ', '4-тон: бұйрықтай күрт төмендейді', 'tone 4: falls sharply, like a command'],
      ['a', 'ma', 'лёгкий тон: коротко и слабо, без значка', 'бейтарап тон: қысқа әрі әлсіз, белгісіз', 'neutral tone: short and weak, no mark'],
    ]),
    table(['Сравните на слух', 'Тыңдап салыстырыңыз', 'Compare by ear'],
      ['В каждой строке слог один и тот же, меняется только тон. Повторяйте вслух за диктором.', 'Әр жолда буын бірдей, тек тоны өзгереді. Дикторға еріп дауыстап қайталаңыз.', 'In each row the syllable is the same and only the tone changes. Repeat aloud after the speaker.'],
      ['mǎi mài', 'jiē jié', 'hǎo hào', 'shí shì'], ['пары слогов', 'буын жұптары', 'pairs of syllables']),
  ], [
    pairs(['Сопоставьте значок и мелодию.', 'Белгі мен әуенді сәйкестендіріңіз.', 'Match the mark and the melody.'], [['ā', 'ровно', 'бірқалыпты', 'level'], ['á', 'вверх', 'жоғары', 'rising'], ['ǎ', 'вниз и чуть вверх', 'төмен түсіп, сәл жоғары', 'down and a little up'], ['à', 'резко вниз', 'күрт төмен', 'sharply down']], ['Значок рисует движение голоса.', 'Белгі дауыс қозғалысын бейнелейді.', 'The mark draws the movement of the voice.']),
    hear('tāng', 'táng', 'tǎng', 'tàng'), hear('tàng', 'tāng', 'táng', 'tǎng'), hear('táng', 'tāng', 'tǎng', 'tàng'), hear('mǎi', 'mài'),
    pick(['Что меняется, если сказать слог другим тоном?', 'Буынды басқа тонмен айтса, не өзгереді?', 'What changes if you say a syllable in another tone?'], [['Значение слова', 'Сөздің мағынасы', 'The meaning of the word'], ['Только громкость', 'Тек дауыс қаттылығы', 'Only the volume'], ['Ничего', 'Ештеңе', 'Nothing']], ['tāng — суп, táng — сахар.', 'tāng — сорпа, táng — қант.', 'tāng is soup, táng is sugar.']),
  ]),

  lesson('zh-pinyin-simple', ['Гласные и простые согласные', 'Дауыстылар және қарапайым дауыссыздар', 'Vowels and simple consonants'], [
    letters(['Гласные', 'Дауыстылар', 'Vowels'], [
      ['a', 'bā', 'а', 'а', 'a in father'], ['o', 'pò', 'о, перед ним слышно короткое «у»: «пуо»', 'о, алдында қысқа «у» естіледі: «пуо»', 'o with a short w before it: “pwo”'],
      ['e', 'hē', 'между «э» и «ы», губы не округлены', '«э» мен «ы» арасында, ерін дөңгеленбейді', 'like uh, lips not rounded'], ['i', 'nǐ', 'и', 'и', 'ee'],
      ['u', 'bù', 'у', 'у', 'oo'], ['ü', 'nǚ', 'губы как для «у», а говорим «и»; похоже на казахское «ү»', 'ерін «у» айтқандай, ал дыбыс «и»; қазақша «ү»-ге ұқсайды', 'say ee with lips rounded for oo'],
    ]),
    letters(['Без голоса и с выдохом', 'Үнсіз және демді', 'Plain and with a puff of air'], [
      ['b', 'bā', 'слабое «п», без выдоха', 'әлсіз «п», демсіз', 'like p in spin, no puff of air'], ['p', 'pàng', '«п» с сильным выдохом', 'күшті демді «п»', 'p with a strong puff of air'],
      ['d', 'dà', 'слабое «т», без выдоха', 'әлсіз «т», демсіз', 'like t in stop, no puff of air'], ['t', 'tā', '«т» с сильным выдохом', 'күшті демді «т»', 't with a strong puff of air'],
      ['g', 'gāo', 'слабое «к», без выдоха', 'әлсіз «к», демсіз', 'like k in sky, no puff of air'], ['k', 'kàn', '«к» с сильным выдохом', 'күшті демді «к»', 'k with a strong puff of air'],
    ]),
    letters(['Знакомые звуки', 'Таныс дыбыстар', 'Familiar sounds'], [
      ['m', 'māo', 'м', 'м', 'm'], ['f', 'fēn', 'ф', 'ф', 'f'], ['n', 'nǐ', 'н', 'н', 'n'], ['l', 'lái', 'л', 'л', 'l'], ['h', 'hǎo', 'х', 'х', 'h, a little rougher than in English'],
    ]),
    table(['Читаем слоги', 'Буындарды оқимыз', 'Reading syllables'],
      ['Слог складывается из согласной и гласной, как в обычной азбуке. Поднесите ладонь к губам: на p, t, k должен чувствоваться выдох, на b, d, g — нет.', 'Буын кәдімгі әліпбидегідей дауыссыз бен дауыстыдан құралады. Алақаныңызды ерінге жақындатыңыз: p, t, k дегенде дем сезілуі керек, b, d, g дегенде — жоқ.', 'A syllable is a consonant plus a vowel, as in any alphabet. Hold your palm to your lips: you should feel air on p, t, k and none on b, d, g.'],
      ['bā bù bǐ', 'dà dī dú', 'tā tí tái', 'kè kǔ kàn', 'mǐ mǎ máo', 'hē hé hěn'], ['слоги с простыми согласными', 'қарапайым дауыссыздары бар буындар', 'syllables with simple consonants']),
  ], [
    hear('bā', 'fā', 'mā', 'lā'), hear('nǚ', 'nǔ', 'nǐ'), hear('kàn', 'gàn', 'hàn', 'màn'), hear('tā', 'dā', 'lā', 'nā'),
    pick(['В какой паре есть сильный выдох?', 'Қай қатарда күшті дем бар?', 'Which group has a strong puff of air?'], ['p, t, k', 'b, d, g', 'm, n, l'], ['p, t, k произносят с выдохом, b, d, g — без него.', 'p, t, k демді айтылады, b, d, g — демсіз.', 'p, t, k have a puff of air; b, d, g do not.']),
    pick(['Как произнести ü?', 'ü қалай айтылады?', 'How do you say ü?'], [['Губы как для «у», а звук «и»', 'Ерін «у» айтқандай, ал дыбыс «и»', 'Lips as for oo, sound as in ee'], ['Как обычное «у»', 'Кәдімгі «у» сияқты', 'Like plain oo'], ['Как «о»', '«о» сияқты', 'Like o']], ['nǚ — женщина; похоже на казахское «ү».', 'nǚ — әйел; қазақша «ү»-ге ұқсайды.', 'nǚ means woman.']),
  ]),

  lesson('zh-pinyin-hard', ['Особые согласные: j, q, x, zh, ch, sh', 'Ерекше дауыссыздар: j, q, x, zh, ch, sh', 'Special consonants: j, q, x, zh, ch, sh'], [
    letters(['Мягкие: язык у нижних зубов', 'Жұмсақ: тіл төменгі тісте', 'Soft: tongue behind the lower teeth'], [
      ['j', 'jiā', 'мягкое «ц» с призвуком «ч», без выдоха', '«ц» мен «ч» арасындағы жұмсақ дыбыс, демсіз', 'like j in jeep, softer, no puff of air'], ['q', 'qī', 'мягкое «ч» с выдохом', 'жұмсақ демді «ч»', 'like ch in cheap, with a puff of air'], ['x', 'xiǎo', 'мягкое «с», похоже на «щ»', 'жұмсақ «с», «щ»-ға ұқсайды', 'like sh in sheep, softer'],
    ]),
    letters(['Твёрдые: кончик языка загнут вверх', 'Қатаң: тіл ұшы жоғары иіледі', 'Hard: tongue tip curled up'], [
      ['zh', 'zhàn', 'твёрдое «чж», без выдоха', 'қатаң «чж», демсіз', 'like j in jar, tongue curled up'], ['ch', 'chá', 'твёрдое «ч» с выдохом', 'қатаң демді «ч»', 'like ch in chart, tongue curled up'], ['sh', 'shū', 'ш', 'ш', 'sh, tongue curled up'], ['r', 'rén', 'между «ж» и английским r', '«ж» мен ағылшын r арасында', 'between r and the s in measure'],
    ]),
    letters(['Свистящие: язык у зубов', 'Ысқырық: тіл тісте', 'Hissing: tongue at the teeth'], [
      ['z', 'zài', 'слабое «ц», без выдоха', 'әлсіз «ц», демсіз', 'like ds in beds'], ['c', 'cài', '«ц» с выдохом', 'демді «ц»', 'like ts in cats, with a puff of air'], ['s', 'sān', 'с', 'с', 's'],
    ]),
    table(['Сравните ряды', 'Қатарларды салыстырыңыз', 'Compare the rows'],
      ['После zh, ch, sh, r, z, c, s буква i читается не «и», а почти как «ы»: shí, sì. После j, q, x это обычное «и»: qī.', 'zh, ch, sh, r, z, c, s дыбыстарынан кейін i «и» емес, «ы» сияқты оқылады: shí, sì. j, q, x дыбыстарынан кейін — кәдімгі «и»: qī.', 'After zh, ch, sh, r, z, c, s the letter i is not ee but a short buzzing sound: shí, sì. After j, q, x it is a plain ee: qī.'],
      ['jǐ qī xī', 'zhǐ chī shí', 'zài cài sān', 'rì cì sì'], ['мягкие, твёрдые и свистящие', 'жұмсақ, қатаң және ысқырық', 'soft, hard and hissing']),
  ], [
    hear('chī', 'qī', 'shī', 'xī'), hear('xī', 'shī', 'sī', 'qī'), hear('cài', 'zài', 'sài', 'chài'), hear('zhàn', 'jiàn', 'chàn', 'zàn'),
    pick(['Где буква i читается почти как «ы»?', 'Қай буында i «ы» сияқты оқылады?', 'Where is i a short buzzing sound, not ee?'], ['shí', 'qī', 'nǐ', 'xī'], ['После zh, ch, sh, r, z, c, s буква i звучит почти как «ы».', 'zh, ch, sh, r, z, c, s дыбыстарынан кейін i «ы» сияқты естіледі.', 'After zh, ch, sh, r, z, c, s the letter i is a buzzing sound.']),
    pick(['Какая буква звучит похоже на «ц» с выдохом?', 'Қай әріп демді «ц» сияқты естіледі?', 'Which letter sounds like ts with a puff of air?'], ['c', 'k', 'q', 's'], ['c — это «ц» с выдохом, а не «к»: cài.', 'c — «к» емес, демді «ц»: cài.', 'c is ts with a puff of air, never k: cài.']),
  ]),

  lesson('zh-pinyin-rules', ['Сложные гласные и правила записи', 'Күрделі дауыстылар және жазу ережелері', 'Compound vowels and spelling rules'], [
    letters(['Сложные гласные', 'Күрделі дауыстылар', 'Compound vowels'], [
      ['ai', 'lái', 'ай', 'ай', 'like eye'], ['ei', 'hēi', 'эй', 'эй', 'like ay in day'], ['ao', 'hǎo', 'ао', 'ао', 'like ow in how'], ['ou', 'dōu', 'оу', 'оу', 'like o in go'],
      ['ie', 'xiě', 'ие', 'ие', 'like ye in yes'], ['uo', 'duō', 'уо', 'уо', 'like wo in war'], ['iu', 'liù', 'пишется iu, читается «иоу»', 'iu деп жазылады, «иоу» деп оқылады', 'written iu, read “yo” as in yo-yo'], ['ui', 'shuǐ', 'пишется ui, читается «уэй»', 'ui деп жазылады, «уэй» деп оқылады', 'written ui, read “way”'],
    ]),
    table(['-n и -ng', '-n және -ng', '-n and -ng'], ['В конце слога бывают только n и ng. Звук ng — как «ң» в казахском «таң»: язык не касается зубов.', 'Буын соңында тек n мен ng болады. ng — «таң» сөзіндегі «ң»: тіл тіске тимейді.', 'Only n and ng can end a syllable. ng is the sound in song: the tongue does not touch the teeth.'],
      ['fēn fàng', 'mén mèng', 'xīn xìng', 'nán máng'], ['слева -n, справа -ng', 'сол жақта -n, оң жақта -ng', '-n on the left, -ng on the right']),
    table(['y, w и спрятанная ü', 'y, w және жасырын ü', 'y, w and the hidden ü'], ['Если слога без согласной не хватает буквы в начале, пишут y или w: i → yi, u → wu, ü → yu.\n\nПосле j, q, x и y точки над ü не ставят, но читают всё равно ü: qù, yú, xuě.', 'Буын дауыссыздан басталмаса, алдына y немесе w жазылады: i → yi, u → wu, ü → yu.\n\nj, q, x және y әріптерінен кейін ü үстіндегі нүктелер қойылмайды, бірақ бәрібір ü оқылады: qù, yú, xuě.', 'When a syllable has no consonant at the start, y or w is written: i → yi, u → wu, ü → yu.\n\nAfter j, q, x and y the dots of ü are dropped, but it is still read ü: qù, yú, xuě.'],
      ['yī wǔ yú', 'qù jǔ xuě'], ['послушайте спрятанную ü', 'жасырын ü дыбысын тыңдаңыз', 'listen for the hidden ü']),
    reading(l('Два третьих тона рядом', 'Қатар тұрған екі үшінші тон', 'Two third tones together'), l('Если подряд стоят два третьих тона, первый читают как второй: пишем nǐ hǎo, а говорим ní hǎo. Это первое слово, которое вы встретите в следующем разделе.', 'Екі үшінші тон қатар келсе, біріншісі екінші тон сияқты оқылады: nǐ hǎo деп жазып, ní hǎo дейміз. Бұл — келесі бөлімдегі алғашқы сөз.', 'When two third tones stand together, the first is read as the second tone: we write nǐ hǎo and say ní hǎo. This is the first word of the next section.'), '你好', 'nǐ hǎo', l('здравствуйте', 'сәлеметсіз бе', 'hello')),
  ], [
    hear('liù', 'lòu', 'lù', 'lüè'), hear('shuǐ', 'shuǒ', 'shǎi', 'shǔ'), hear('fàng', 'fàn', 'fèn', 'fèng'), hear('mén', 'méng', 'mán', 'máng'),
    pick(['Как читается u в слоге qù?', 'qù буынында u қалай оқылады?', 'How is u read in qù?'], [['Как ü', 'ü сияқты', 'As ü'], ['Как обычное «у»', 'Кәдімгі «у» сияқты', 'As plain oo'], ['Не читается', 'Оқылмайды', 'It is silent']], ['После j, q, x, y буква u — это ü.', 'j, q, x, y әріптерінен кейін u — бұл ü.', 'After j, q, x, y the letter u is ü.']),
    pick(['Как произносят nǐ hǎo?', 'nǐ hǎo қалай айтылады?', 'How is nǐ hǎo pronounced?'], ['ní hǎo', 'nì hǎo', 'nǐ háo'], ['Первый из двух третьих тонов становится вторым.', 'Екі үшінші тонның біріншісі екінші тонға айналады.', 'The first of two third tones becomes the second tone.']),
  ]),
];

lessons.push({ slug: 'zh-pinyin-test', draft: { title: l('Тест: пиньинь и тоны', 'Тест: пиньинь және тондар', 'Test: pinyin and tones'), minutes: 10,
  blocks: [reading(l('Перед тестом', 'Тест алдында', 'Before the quiz'), l('В тесте 10 заданий на тоны и чтение пиньиня. Для зачёта нужно 8 верных ответов (80%). После зачёта откроются уроки со словами. Пробовать можно сколько угодно раз.', 'Тестте тондар мен пиньиньді оқуға арналған 10 тапсырма бар. Өту үшін 8 дұрыс жауап (80%) керек. Тесттен өткен соң сөздер бар сабақтар ашылады. Қанша рет болса да тапсыруға болады.', 'The quiz has 10 questions on tones and reading pinyin. You need 8 correct answers (80%). Passing it opens the lessons with words. You can try as many times as you like.'), '加油！', 'Jiāyóu!', l('Удачи!', 'Сәттілік!', 'Good luck!'))],
  quiz: { ...tasks('zh-pinyin-test', [
    hear('tǎng', 'tāng', 'táng', 'tàng'), hear('mài', 'mǎi', 'māi', 'mái'), hear('jiē', 'jié', 'jiě', 'jiè'), hear('kàn', 'gàn', 'hàn', 'tàn'), hear('qī', 'chī', 'jī', 'xī'),
    hear('shū', 'xū', 'sū', 'chū'), hear('cì', 'zì', 'sì', 'chì'), hear('mèng', 'mèn', 'màng', 'màn'), hear('yú', 'wú', 'yí', 'yóu'),
    pairs(['Сопоставьте запись и чтение.', 'Жазылуы мен оқылуын сәйкестендіріңіз.', 'Match the spelling and the sound.'], [['iu', 'иоу', 'иоу', 'yo'], ['ui', 'уэй', 'уэй', 'way'], ['ao', 'ао', 'ао', 'ow'], ['ie', 'ие', 'ие', 'ye']], ['iu читается «иоу», ui — «уэй».', 'iu «иоу», ui «уэй» деп оқылады.', 'iu is read “yo”, ui is read “way”.']),
  ]), kind: 'module' } } });

await writeModule('docs/zh-content/pinyin.json', 'zh-pinyin', lessons);
