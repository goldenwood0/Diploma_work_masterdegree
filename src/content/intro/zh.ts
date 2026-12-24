import { defineIntro } from './types';

export default defineIntro({
  title: { ru: 'О китайском языке', kk: 'Қытай тілі туралы', en: 'About Chinese' },
  lead: {
    ru: 'В курсе изучаем путунхуа — стандартный китайский — и упрощённые иероглифы.',
    kk: 'Курста путунхуаны — стандартты қытай тілін — және жеңілдетілген иероглифтерді үйренеміз.',
    en: 'This course teaches Putonghua, the standard form of Chinese, with simplified characters.',
  },
  sources: {
    speakers: { title: 'Ethnologue 2026, Wikipedia', url: 'https://en.wikipedia.org/wiki/List_of_languages_by_total_number_of_speakers', lang: 'en' },
    un: { title: 'United Nations: official languages', url: 'https://ask.un.org/faq/14463', lang: 'en' },
    history: { title: 'Wikipedia: History of the Chinese language', url: 'https://en.wikipedia.org/wiki/History_of_the_Chinese_language', lang: 'en' },
    standard: { title: 'Wikipedia: Standard Chinese', url: 'https://en.wikipedia.org/wiki/Standard_Chinese', lang: 'en' },
    characters: { title: 'Wikipedia: Chinese characters', url: 'https://en.wikipedia.org/wiki/Chinese_characters', lang: 'en' },
    pinyin: { title: 'The Progress of Pinyin (PDF)', url: 'https://www.cia.gov/resources/csi/static/The-Progress-of-Pinyin.pdf', lang: 'en' },
    law: { title: '国家通用语言文字法 (CECC)', url: 'https://www.cecc.gov/resources/legal-provisions/law-of-the-peoples-republic-of-china-on-a-common-spoken-and-written', lang: 'zh' },
    phonology: { title: 'Wikipedia: Standard Chinese phonology', url: 'https://en.wikipedia.org/wiki/Standard_Chinese_phonology', lang: 'en' },
  },
  why: [
    {
      title: { ru: 'Больше миллиарда собеседников', kk: 'Миллиардтан астам сөйлеуші', en: 'Over a billion people to talk to' },
      text: {
        ru: 'На нём говорят около 1,18 млрд человек. Для 988 млн он родной — это больше, чем у любого другого языка.',
        kk: 'Бұл тілде шамамен 1,18 млрд адам сөйлейді. Оның 988 миллионы үшін ол — ана тілі, бұл кез келген басқа тілден көп.',
        en: 'About 1.18 billion people speak it. It is the first language of 988 million, more than any other language.',
      },
      sources: ['speakers'],
    },
    {
      title: { ru: 'Язык ООН и соседней страны', kk: 'БҰҰ-ның және көрші елдің тілі', en: 'A UN language and a neighbour’s language' },
      text: {
        ru: 'Китайский — один из шести официальных языков ООН. Китай граничит с Казахстаном и Россией, поэтому язык полезен в учёбе, работе и поездках.',
        kk: 'Қытай тілі — БҰҰ-ның алты ресми тілінің бірі. Қытай Қазақстанмен және Ресеймен шектеседі, сондықтан бұл тіл оқуда, жұмыста және сапарда пайдалы.',
        en: 'Chinese is one of the six official UN languages. China borders Kazakhstan and Russia, so it is useful for study, work and travel.',
      },
      sources: ['un'],
    },
    {
      title: { ru: 'Слова не изменяются', kk: 'Сөздер өзгермейді', en: 'Words do not change form' },
      text: {
        ru: 'Нет падежей, родов и спряжений. Выученное слово можно сразу ставить в предложение.',
        kk: 'Септік, род және жіктеу жоқ. Жаттаған сөзді бірден сөйлемге қоюға болады.',
        en: 'There are no cases, genders or conjugations. You can use a new word in a sentence straight away.',
      },
    },
    {
      title: { ru: 'Помогает с японским', kk: 'Жапон тіліне көмектеседі', en: 'It helps with Japanese' },
      text: {
        ru: 'Японские кандзи пришли из Китая. Многие знакомые знаки встретятся снова: 学生 — «студент» в обоих языках.',
        kk: 'Жапон кандзилері Қытайдан келген. Таныс таңбалардың көбі қайта кездеседі: 学生 екі тілде де «студент» дегенді білдіреді.',
        en: 'Japanese kanji came from China. You will meet many familiar characters again: 学生 means “student” in both languages.',
      },
    },
  ],
  history: [
    {
      when: { ru: 'около 1250 г. до н. э.', kk: 'б.з.д. шамамен 1250 ж.', en: 'c. 1250 BCE' },
      text: {
        ru: 'Самые ранние известные надписи: гадательные тексты на костях, найденные у города Аньян. От этих знаков произошли современные иероглифы.',
        kk: 'Белгілі ең көне жазулар: Аньян қаласының маңынан табылған сүйектегі бал ашу мәтіндері. Қазіргі иероглифтер осы таңбалардан шыққан.',
        en: 'The earliest known inscriptions: divination texts on bones found near Anyang. Modern characters descend from these signs.',
      },
      sources: ['history', 'characters'],
    },
    {
      when: { ru: '601 г.', kk: '601 ж.', en: '601' },
      text: {
        ru: 'Составлен словарь рифм «Цеюнь». По нему учёные восстанавливают произношение того времени.',
        kk: '«Цеюнь» ұйқас сөздігі жасалды. Ғалымдар сол кездегі айтылымды осы сөздік арқылы қалпына келтіреді.',
        en: 'The Qieyun rhyme dictionary is compiled. Scholars use it to reconstruct the pronunciation of its time.',
      },
      sources: ['history'],
    },
    {
      when: { ru: 'XI–XII вв.', kk: 'XI–XII ғғ.', en: '11th–12th centuries' },
      text: {
        ru: 'Складывается старый мандарин — предшественник современного северного китайского.',
        kk: 'Ескі мандарин — қазіргі солтүстік қытай тілінің бастауы — қалыптасады.',
        en: 'Old Mandarin emerges, the forerunner of today’s northern Chinese.',
      },
      sources: ['history'],
    },
    {
      when: { ru: '1932–1956 гг.', kk: '1932–1956 жж.', en: '1932–1956' },
      text: {
        ru: 'Нормой произношения становится пекинское: сначала в словаре 1932 года, затем в определении путунхуа 1956 года. В том же 1956 году публикуют проект упрощения иероглифов.',
        kk: 'Айтылым нормасы ретінде Пекин айтылымы бекітіледі: алдымен 1932 жылғы сөздікте, кейін путунхуаның 1956 жылғы анықтамасында. Сол 1956 жылы иероглифтерді жеңілдету жобасы жарияланады.',
        en: 'Beijing pronunciation becomes the norm, first in a 1932 dictionary and then in the 1956 definition of Putonghua. A draft scheme of simplified characters is published in 1956 too.',
      },
      sources: ['standard', 'characters'],
    },
    {
      when: { ru: '1958 г.', kk: '1958 ж.', en: '1958' },
      text: {
        ru: 'Утверждён пиньинь — запись китайских звуков латиницей. С него начинают и ученики в нашем курсе.',
        kk: 'Пиньинь — қытай дыбыстарын латын әрпімен жазу жүйесі — бекітілді. Біздің курс та осыдан басталады.',
        en: 'Pinyin, the Latin spelling of Chinese sounds, is approved. Our course starts with it too.',
      },
      sources: ['pinyin'],
    },
    {
      when: { ru: '2001 г.', kk: '2001 ж.', en: '2001' },
      text: {
        ru: 'Вступает в силу закон КНР: общегосударственный язык — путунхуа и нормативные иероглифы.',
        kk: 'ҚХР заңы күшіне енді: жалпымемлекеттік тіл — путунхуа мен нормативті иероглифтер.',
        en: 'A Chinese law takes effect that makes Putonghua and standardized characters the national common language.',
      },
      sources: ['law'],
    },
  ],
  pitch: {
    title: { ru: 'Четыре тона меняют смысл слова', kk: 'Төрт тон сөз мағынасын өзгертеді', en: 'Four tones change the meaning' },
    text: {
      ru: 'Один и тот же слог, сказанный с другой мелодией, — это другое слово. Поэтому тон учат сразу вместе со словом. Линия показывает, как движется голос.',
      kk: 'Бір буын басқа әуенмен айтылса, басқа сөзге айналады. Сондықтан тонды сөзбен бірге бірден жаттайды. Сызық дауыстың қалай қозғалатынын көрсетеді.',
      en: 'The same syllable said with a different melody is a different word, so learn the tone together with the word. The line shows how your voice moves.',
    },
    words: [
      { name: { ru: '1-й тон', kk: '1-тон', en: 'Tone 1' }, hint: { ru: 'высокий и ровный', kk: 'жоғары, бірқалыпты', en: 'high and level' }, contour: [5, 5], written: '妈', reading: 'mā', meaning: { ru: 'мама', kk: 'ана', en: 'mother' } },
      { name: { ru: '2-й тон', kk: '2-тон', en: 'Tone 2' }, hint: { ru: 'идёт вверх, как в вопросе «да?»', kk: 'жоғары көтеріледі, «иә?» деп сұрағандай', en: 'rises, as in “what?”' }, contour: [3, 5], written: '麻', reading: 'má', meaning: { ru: 'конопля', kk: 'кендір', en: 'hemp' } },
      { name: { ru: '3-й тон', kk: '3-тон', en: 'Tone 3' }, hint: { ru: 'низкий: вниз и немного вверх', kk: 'төмен: түсіп, сәл көтеріледі', en: 'low: dips, then rises a little' }, contour: [2, 1, 4], written: '马', reading: 'mǎ', meaning: { ru: 'лошадь', kk: 'жылқы', en: 'horse' } },
      { name: { ru: '4-й тон', kk: '4-тон', en: 'Tone 4' }, hint: { ru: 'резко вниз, как приказ', kk: 'бұйрықтай күрт төмендейді', en: 'falls sharply, like a command' }, contour: [5, 1], written: '骂', reading: 'mà', meaning: { ru: 'ругать', kk: 'ұрсу', en: 'to scold' } },
    ],
    notes: [
      {
        ru: 'Есть ещё нейтральный тон: короткий и слабый, без значка над гласной. Например, вопросительная частица 吗 ma.',
        kk: 'Бейтарап тон да бар: қысқа әрі әлсіз, дауысты үстінде белгі қойылмайды. Мысалы, 吗 ma сұрау шылауы.',
        en: 'There is also a neutral tone: short and weak, with no mark over the vowel. An example is the question particle 吗 ma.',
      },
      {
        ru: 'Рядом тоны иногда меняются. Два третьих подряд: 你好 пишут nǐ hǎo, а говорят ní hǎo.',
        kk: 'Қатар тұрған тондар кейде өзгереді. Екі үшінші тон қатар келсе: 你好 nǐ hǎo деп жазылып, ní hǎo деп айтылады.',
        en: 'Neighbouring tones sometimes change. With two third tones in a row, 你好 is written nǐ hǎo but said ní hǎo.',
      },
    ],
    sources: ['phonology'],
  },
  features: [
    {
      title: { ru: 'Иероглифы вместо алфавита', kk: 'Әліпби орнына иероглифтер', en: 'Characters instead of an alphabet' },
      text: {
        ru: 'Грамотный человек активно использует около 3000–4000 знаков. Их не нужно зубрить как рисунки: больше половины частых знаков состоят из подсказки о смысле и подсказки о звуке.',
        kk: 'Сауатты адам шамамен 3000–4000 таңбаны белсенді қолданады. Оларды сурет сияқты жаттаудың қажеті жоқ: жиі таңбалардың жартысынан көбі мағына мен дыбысқа нұсқайтын бөліктерден тұрады.',
        en: 'A literate person actively uses about 3,000–4,000 characters. You need not memorise them as pictures: over half of the common ones combine a hint at the meaning with a hint at the sound.',
      },
      examples: [{ written: '女 + 马 = 妈', reading: 'nǚ + mǎ = mā', meaning: { ru: '«женщина» + звук ma = «мама»', kk: '«әйел» + ma дыбысы = «ана»', en: '“woman” + the sound ma = “mother”' } }],
      sources: ['characters'],
    },
    {
      title: { ru: 'Пиньинь — подсказка к чтению', kk: 'Пиньинь — оқуға көмек', en: 'Pinyin tells you the sound' },
      text: {
        ru: 'Пиньинь записывает звуки латиницей, но читается не по-английски. Буквы q, x, zh, c обозначают особые звуки, их разберём в уроках.',
        kk: 'Пиньинь дыбыстарды латын әрпімен жазады, бірақ ағылшынша оқылмайды. q, x, zh, c әріптері ерекше дыбыстарды білдіреді, оларды сабақтарда үйренеміз.',
        en: 'Pinyin writes sounds in Latin letters but is not read as in English. The letters q, x, zh and c stand for special sounds that the lessons cover.',
      },
      examples: [{ written: '谢谢', reading: 'xièxie', meaning: { ru: 'спасибо', kk: 'рақмет', en: 'thank you' } }],
    },
    {
      title: { ru: 'Смысл держится на порядке слов', kk: 'Мағына сөз ретіне байланысты', en: 'Word order carries the meaning' },
      text: {
        ru: 'Обычный порядок: кто, что делает, что. Глагол одинаков для всех лиц, а время показывают слова вроде «вчера» и служебные частицы.',
        kk: 'Әдеттегі рет: кім, не істейді, нені. Етістік барлық жақта бірдей, ал шақты «кеше» сияқты сөздер мен шылаулар білдіреді.',
        en: 'The usual order is subject, verb, object. The verb is the same for every person, and time is shown by words such as “yesterday” and by particles.',
      },
      examples: [
        { written: '我喝茶。', reading: 'Wǒ hē chá.', meaning: { ru: 'Я пью чай.', kk: 'Мен шай ішемін.', en: 'I drink tea.' } },
        { written: '他喝茶。', reading: 'Tā hē chá.', meaning: { ru: 'Он пьёт чай.', kk: 'Ол шай ішеді.', en: 'He drinks tea.' } },
      ],
    },
    {
      title: { ru: 'Счётные слова', kk: 'Мөлшер сөздер', en: 'Measure words' },
      text: {
        ru: 'Между числом и предметом ставят счётное слово, как «пять голов скота». Для книг это 本, а самое общее — 个.',
        kk: 'Сан мен заттың арасына мөлшер сөз қойылады, «бес бас мал» дегендей. Кітап үшін бұл — 本, ал ең жалпысы — 个.',
        en: 'A measure word goes between a number and a thing, as in “five head of cattle”. For books it is 本, and the most general one is 个.',
      },
      examples: [
        { written: '三本书', reading: 'sān běn shū', meaning: { ru: 'три книги', kk: 'үш кітап', en: 'three books' } },
        { written: '三个人', reading: 'sān ge rén', meaning: { ru: 'три человека', kk: 'үш адам', en: 'three people' } },
      ],
    },
  ],
});
