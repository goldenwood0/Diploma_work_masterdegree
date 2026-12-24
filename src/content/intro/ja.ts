import { defineIntro } from './types';

export default defineIntro({
  title: { ru: 'О японском языке', kk: 'Жапон тілі туралы', en: 'About Japanese' },
  lead: {
    ru: 'В курсе изучаем стандартный японский, основанный на речи Токио. Начинаем с каны, японской слоговой азбуки.',
    kk: 'Курста Токио сөйлеуіне негізделген стандартты жапон тілін үйренеміз. Канадан, яғни жапонның буындық әліпбиінен бастаймыз.',
    en: 'This course teaches standard Japanese, based on Tokyo speech. We start with kana, the Japanese syllabary.',
  },
  sources: {
    speakers: { title: 'Ethnologue 2026, Wikipedia', url: 'https://en.wikipedia.org/wiki/List_of_languages_by_total_number_of_speakers', lang: 'en' },
    learners: { title: 'Japan Foundation: survey 2024 (PDF)', url: 'https://www.jpf.go.jp/e/project/japanese/survey/result/information/dl/overview_of_survey_results_en.pdf', lang: 'en' },
    language: { title: 'Wikipedia: Japanese language', url: 'https://en.wikipedia.org/wiki/Japanese_language', lang: 'en' },
    omniglot: { title: 'Omniglot: Japanese', url: 'https://www.omniglot.com/writing/japanese_language.htm', lang: 'en' },
    old: { title: 'Wikipedia: Old Japanese', url: 'https://en.wikipedia.org/wiki/Old_Japanese', lang: 'en' },
    kanji: { title: 'Wikipedia: Kanji', url: 'https://en.wikipedia.org/wiki/Kanji', lang: 'en' },
    kana: { title: 'Wikipedia: Kana', url: 'https://en.wikipedia.org/wiki/Kana', lang: 'en' },
    hiragana: { title: 'Wikipedia: Hiragana', url: 'https://en.wikipedia.org/wiki/Hiragana', lang: 'en' },
    manyogana: { title: 'Wikipedia: Man’yōgana', url: 'https://en.wikipedia.org/wiki/Man%27y%C5%8Dgana', lang: 'en' },
    joyo: { title: '文化庁: 常用漢字表', url: 'https://www.bunka.go.jp/prmagazine/rensai/kotoba/kotoba_009.html', lang: 'ja' },
    accent: { title: 'Wikipedia: Japanese pitch accent', url: 'https://en.wikipedia.org/wiki/Japanese_pitch_accent', lang: 'en' },
  },
  why: [
    {
      title: { ru: 'Его учат 4 миллиона человек', kk: 'Оны 4 миллион адам үйренеді', en: 'Four million people are learning it' },
      text: {
        ru: 'В 2024 году японский изучали 4 000 750 человек в учебных заведениях 143 стран и регионов.',
        kk: '2024 жылы 143 ел мен аймақтың оқу орындарында жапон тілін 4 000 750 адам үйренді.',
        en: 'In 2024, 4,000,750 people were studying Japanese at institutions in 143 countries and regions.',
      },
      sources: ['learners'],
    },
    {
      title: { ru: 'Культура без перевода', kk: 'Аудармасыз мәдениет', en: 'Culture without translation' },
      text: {
        ru: 'На японском говорят около 126 млн человек, в основном в Японии. Язык открывает аниме, мангу, игры и книги в оригинале, а также учёбу и работу в стране.',
        kk: 'Жапон тілінде шамамен 126 млн адам сөйлейді, көбі Жапонияда тұрады. Бұл тіл аниме, манга, ойындар мен кітаптарды түпнұсқада түсінуге, сол елде оқып, жұмыс істеуге жол ашады.',
        en: 'About 126 million people speak it, mostly in Japan. It opens up anime, manga, games and books in the original, and study or work in the country.',
      },
      sources: ['speakers', 'language'],
    },
    {
      title: { ru: 'Знакомый порядок для казахоязычных', kk: 'Қазақ тіліндегідей сөз реті', en: 'Familiar order for Kazakh speakers' },
      text: {
        ru: 'Глагол стоит в конце, как в казахском: パンを食べます строится так же, как «нан жеймін». Частицы после слов напоминают казахские падежные окончания.',
        kk: 'Етістік қазақ тіліндегідей сөйлем соңында тұрады: パンを食べます «нан жеймін» сияқты құрылады. Сөзден кейінгі шылаулар септік жалғауларына ұқсайды.',
        en: 'The verb comes last, as in Kazakh: パンを食べます is built like Kazakh “нан жеймін”. Particles after words resemble Kazakh case endings.',
      },
    },
    {
      title: { ru: 'Простые звуки', kk: 'Қарапайым дыбыстар', en: 'Simple sounds' },
      text: {
        ru: 'Всего пять гласных, и большинство слогов — это согласный и гласный. Начать говорить можно с первых уроков.',
        kk: 'Бар болғаны бес дауысты дыбыс бар, буындардың көбі дауыссыз бен дауыстыдан тұрады. Алғашқы сабақтардан сөйлей бастауға болады.',
        en: 'There are only five vowels, and most syllables are a consonant plus a vowel. You can start speaking from the first lessons.',
      },
    },
  ],
  history: [
    {
      when: { ru: 'Происхождение', kk: 'Шығу тегі', en: 'Origins' },
      text: {
        ru: 'Японский входит в одну семью с рюкюскими языками юга Японии. Китайскому он не родственник, хотя взял из него письменность и, возможно, половину слов.',
        kk: 'Жапон тілі Жапонияның оңтүстігіндегі рюкю тілдерімен бір тіл семьясына жатады. Қытай тіліне туыс емес, бірақ одан жазуды және, бәлкім, сөздердің жартысын алған.',
        en: 'Japanese belongs to one family with the Ryukyuan languages of southern Japan. It is not related to Chinese, though it borrowed its writing and perhaps half of its words from there.',
      },
      sources: ['language', 'omniglot'],
    },
    {
      when: { ru: 'около V в.', kk: 'шамамен V ғ.', en: 'c. 5th century' },
      text: {
        ru: 'В Японии начинают широко использовать китайские иероглифы. Своей письменности до этого не было.',
        kk: 'Жапонияда қытай иероглифтері кеңінен қолданыла бастайды. Оған дейін өз жазуы болмаған.',
        en: 'Chinese characters come into significant use in Japan, which had no writing of its own before.',
      },
      sources: ['kanji'],
    },
    {
      when: { ru: 'VIII в.', kk: 'VIII ғ.', en: '8th century' },
      text: {
        ru: 'Первые крупные тексты на японском: песни в «Кодзики» (712) и антология «Манъёсю» (около 759), более 4500 стихотворений. Иероглифами записывали звуки японских слов.',
        kk: 'Жапон тіліндегі алғашқы ірі мәтіндер: «Кодзикидегі» әндер (712) және «Манъёсю» антологиясы (шамамен 759), 4500-ден астам өлең. Иероглифтермен жапон сөздерінің дыбысталуын жазған.',
        en: 'The first major texts in Japanese: the songs in the Kojiki (712) and the Man’yōshū anthology (c. 759) of over 4,500 poems. Characters were used to write the sounds of Japanese words.',
      },
      sources: ['old', 'manyogana'],
    },
    {
      when: { ru: 'с IX в.', kk: 'IX ғ. бастап', en: 'from the 9th century' },
      text: {
        ru: 'Из упрощённых иероглифов вырастает кана. Хирагана вышла из скорописи и распространилась среди придворных женщин, катакану из частей знаков создали буддийские монахи.',
        kk: 'Ықшамдалған иероглифтерден кана пайда болады. Хирагана жылдам жазудан шығып, сарай әйелдері арасында тараған, катакананы таңба бөліктерінен будда монахтары жасаған.',
        en: 'Kana grows out of simplified characters. Hiragana came from cursive writing and spread among court women; Buddhist monks made katakana from parts of characters.',
      },
      sources: ['kana', 'hiragana', 'manyogana'],
    },
    {
      when: { ru: 'XVII–XIX вв.', kk: 'XVII–XIX ғғ.', en: '17th–19th centuries' },
      text: {
        ru: 'Основа нормы смещается из района Киото и Осаки в Эдо — будущий Токио.',
        kk: 'Тіл нормасының негізі Киото мен Осака өңірінен Эдоға — болашақ Токиоға — ауысады.',
        en: 'The basis of the standard shifts from the Kyoto and Osaka area to Edo, the future Tokyo.',
      },
      sources: ['language'],
    },
    {
      when: { ru: '1900–2010 гг.', kk: '1900–2010 жж.', en: '1900–2010' },
      text: {
        ru: 'Закрепляют современный набор каны (1900) и упрощают орфографию (1946). Список общеупотребительных кандзи после пересмотра 2010 года содержит 2136 знаков.',
        kk: 'Кананың қазіргі жиынтығы бекітіледі (1900), емле жеңілдетіледі (1946). Жалпы қолданыстағы кандзи тізімінде 2010 жылғы қайта қараудан кейін 2136 таңба бар.',
        en: 'The modern kana set is fixed (1900) and spelling is simplified (1946). Since its 2010 revision, the list of kanji for general use has 2,136 characters.',
      },
      sources: ['kana', 'joyo'],
    },
  ],
  pitch: {
    title: { ru: 'Тонов нет, но высота голоса важна', kk: 'Тон жоқ, бірақ дауыс биіктігі маңызды', en: 'No tones, but pitch matters' },
    text: {
      ru: 'В отличие от китайского, у каждого слога нет своего тона. В слове есть одно место, где голос падает, и иногда оно различает слова. Линия показывает высоту голоса в речи Токио.',
      kk: 'Қытай тілінен айырмашылығы — әр буынның өз тоны жоқ. Сөзде дауыс төмендейтін бір орын болады, кейде ол сөздерді ажыратады. Сызық Токио сөйлеуіндегі дауыс биіктігін көрсетеді.',
      en: 'Unlike Chinese, syllables do not each have a tone. A word has one place where the voice drops, and sometimes that tells words apart. The line shows pitch in Tokyo speech.',
    },
    words: [
      { name: { ru: 'Падение в начале', kk: 'Басында төмендейді', en: 'Early drop' }, hint: { ru: 'ха высоко, си низко', kk: 'ха жоғары, си төмен', en: 'ha is high, shi is low' }, contour: [4, 1], written: '箸', reading: 'hashi', meaning: { ru: 'палочки для еды', kk: 'тамақ таяқшалары', en: 'chopsticks' } },
      { name: { ru: 'Подъём', kk: 'Көтеріледі', en: 'Rise' }, hint: { ru: 'ха низко, си высоко', kk: 'ха төмен, си жоғары', en: 'ha is low, shi is high' }, contour: [1, 4], written: '橋', reading: 'hashi', meaning: { ru: 'мост', kk: 'көпір', en: 'bridge' } },
    ],
    notes: [
      {
        ru: 'Новичку достаточно слушать и повторять: смысл обычно понятен из контекста, а в разных районах Японии мелодия разная.',
        kk: 'Жаңадан бастаушыға тыңдап, қайталау жеткілікті: мағына әдетте контекстен түсінікті, ал Жапонияның әр өңірінде әуен әртүрлі.',
        en: 'As a beginner, just listen and repeat: context usually makes the meaning clear, and the melody differs between regions of Japan.',
      },
    ],
    sources: ['accent', 'language'],
  },
  features: [
    {
      title: { ru: 'Три письма в одном предложении', kk: 'Бір сөйлемде үш жазу', en: 'Three scripts in one sentence' },
      text: {
        ru: 'Хирагана — для японских слов и окончаний, катакана — в основном для заимствований, кандзи — для корней слов. В каждой азбуке 46 основных знаков, с них и начинаем.',
        kk: 'Хирагана — жапон сөздері мен жалғаулар үшін, катакана — негізінен кірме сөздер үшін, кандзи — сөз түбірлері үшін. Әр әліпбиде 46 негізгі таңба бар, солардан бастаймыз.',
        en: 'Hiragana is for Japanese words and endings, katakana mainly for loanwords, and kanji for word roots. Each syllabary has 46 basic characters, and we start with those.',
      },
      examples: [
        { written: '私はコーヒーを飲みます。', reading: 'Watashi wa kōhī o nomimasu.', meaning: { ru: 'Я пью кофе. Кандзи: 私, 飲. Катакана: コーヒー. Остальное — хирагана.', kk: 'Мен кофе ішемін. Кандзи: 私, 飲. Катакана: コーヒー. Қалғаны — хирагана.', en: 'I drink coffee. Kanji: 私, 飲. Katakana: コーヒー. The rest is hiragana.' } },
      ],
    },
    {
      title: { ru: 'Долгота меняет смысл', kk: 'Созылыңқылық мағынаны өзгертеді', en: 'Length changes the meaning' },
      text: {
        ru: 'Японский держит ровный ритм. Долгий гласный и удвоенный согласный занимают лишнюю долю, и слово становится другим.',
        kk: 'Жапон тілінің ырғағы бірқалыпты. Созылыңқы дауысты мен қосарланған дауыссыз қосымша үлес алады да, сөз басқаша мағына береді.',
        en: 'Japanese keeps an even rhythm. A long vowel or a double consonant takes an extra beat and makes a different word.',
      },
      examples: [
        { written: 'おばさん', reading: 'obasan', meaning: { ru: 'тётя', kk: 'апай, тәте', en: 'aunt' } },
        { written: 'おばあさん', reading: 'obāsan', meaning: { ru: 'бабушка', kk: 'әже', en: 'grandmother' } },
      ],
      sources: ['language'],
    },
    {
      title: { ru: 'Глагол в конце, частицы после слов', kk: 'Етістік соңында, шылаулар сөзден кейін', en: 'Verb last, particles after words' },
      text: {
        ru: 'Роль слова показывает частица после него: は отмечает тему, を — объект действия. Глагол завершает предложение.',
        kk: 'Сөздің қызметін одан кейінгі шылау көрсетеді: は тақырыпты, を іс-әрекет нысанын білдіреді. Сөйлемді етістік аяқтайды.',
        en: 'A particle after a word shows its role: は marks the topic and を the object. The verb ends the sentence.',
      },
      examples: [{ written: '私はパンを食べます。', reading: 'Watashi wa pan o tabemasu.', meaning: { ru: 'Я ем хлеб (дословно «я — хлеб — ем»).', kk: 'Мен нан жеймін.', en: 'I eat bread (literally “I, bread, eat”).' } }],
      sources: ['language'],
    },
    {
      title: { ru: 'У кандзи несколько чтений', kk: 'Кандзидің бірнеше оқылуы бар', en: 'Kanji have several readings' },
      text: {
        ru: 'Одно чтение — исконно японское, другое пришло из Китая вместе со знаком. Поэтому учим не отдельные чтения, а целые слова.',
        kk: 'Бір оқылуы — төл жапонша, екіншісі таңбамен бірге Қытайдан келген. Сондықтан жеке оқылуларды емес, тұтас сөздерді жаттаймыз.',
        en: 'One reading is native Japanese, another came from China with the character. So learn whole words, not separate readings.',
      },
      examples: [
        { written: 'あの人', reading: 'ano hito', meaning: { ru: 'тот человек', kk: 'ана адам', en: 'that person' } },
        { written: '日本人', reading: 'nihonjin', meaning: { ru: 'японец, японка', kk: 'жапон', en: 'a Japanese person' } },
      ],
      sources: ['kanji'],
    },
    {
      title: { ru: 'Вежливость — часть грамматики', kk: 'Сыпайылық — грамматиканың бөлігі', en: 'Politeness is part of the grammar' },
      text: {
        ru: 'Форма глагола зависит от того, с кем вы говорите. Начинаем с вежливой формы на ます: она подходит для разговора с незнакомыми.',
        kk: 'Етістік формасы кіммен сөйлесетініңізге байланысты. ます-пен аяқталатын сыпайы түрден бастаймыз: ол бейтаныс адамдармен сөйлесуге жарайды.',
        en: 'The verb form depends on who you are talking to. We start with the polite form in ます, which is safe with people you do not know.',
      },
      examples: [
        { written: '食べます', reading: 'tabemasu', meaning: { ru: 'ем, вежливо', kk: 'жеймін, сыпайы', en: 'eat, polite' } },
        { written: '食べる', reading: 'taberu', meaning: { ru: 'ем, с друзьями', kk: 'жеймін, достар арасында', en: 'eat, with friends' } },
      ],
      sources: ['language'],
    },
  ],
});
