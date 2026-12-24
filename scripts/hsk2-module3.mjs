// HSK 2, module 3: lessons 11–14 and a module test (plan: docs/hsk2-content/README.md). With it the
// HSK 2 course covers all 150 words of the level. Offline content only: writes
// docs/hsk2-content/module3.json after schema validation; never touches the database. DRAFT: needs a
// teacher's review of Chinese, pinyin and ru/kk/en (Kazakh was not written by a native speaker).
// Usage (after server:build): node scripts/hsk2-module3.mjs
import { l, word, vocabulary, reading, goal, dialogue, choice, match, order, input, gap, quiz, matchPrompt, writeModule } from './lesson-kit.mjs';

const lessons = [];

// 11. Exam.
lessons.push({ slug: 'hsk2-exam', draft: { title: l('Экзамен', 'Емтихан', 'The exam'), minutes: 15, blocks: [
  goal(l('Цель: рассказать, как прошёл экзамен, что вы поняли и что сделали с ошибкой.', 'Мақсат: емтихан қалай өткенін, нені түсініп, неден қателескеніңізді айту.', 'Goal: say how an exam went, what you understood and what you got wrong.'),
    '你听懂了吗？', 'Nǐ tīngdǒng le ma?', l('Ты понял (на слух)?', 'Тыңдап түсіндің бе?', 'Did you understand (what you heard)?')),
  vocabulary([
    word('教室', 'jiàoshì', 'классная комната, аудитория', 'сынып бөлмесі, аудитория', 'classroom'),
    word('课', 'kè', 'урок, занятие', 'сабақ', 'lesson, class'),
    word('考试', 'kǎoshì', 'экзамен; сдавать экзамен', 'емтихан; емтихан тапсыру', 'exam; to take an exam'),
    word('题', 'tí', 'задание, вопрос в тесте', 'тапсырма, тест сұрағы', 'question, task in a test'),
    word('问题', 'wèntí', 'вопрос, проблема', 'сұрақ, мәселе', 'question, problem'),
    word('懂', 'dǒng', 'понимать', 'түсіну', 'to understand'),
    word('完', 'wán', 'закончить (после глагола)', 'аяқтау (етістіктен кейін)', 'to finish (after a verb)'),
    word('错', 'cuò', 'неверно, ошибочный', 'қате', 'wrong'),
    word('对', 'duì', 'верно, правильный', 'дұрыс', 'right, correct'),
    word('铅笔', 'qiānbǐ', 'карандаш', 'қарындаш', 'pencil'),
    word('真', 'zhēn', 'действительно, правда', 'шынымен, расында', 'really'),
  ]),
  reading(l('Результат действия: 完, 懂, 对, 错', 'Әрекеттің нәтижесі: 完, 懂, 对, 错', 'Result of an action: 完, 懂, 对, 错'),
    l('Второй глагол или признак после основного показывает результат: 写完 — дописать, 听懂 — понять на слух, 看懂 — понять прочитанное, 做对 — сделать верно, 写错 — написать с ошибкой. Если результата нет, ставят 没, а 了 убирают: 我没听懂 — я не понял. 真 + признак — «действительно»: 真好！',
      'Негізгі етістіктен кейінгі екінші сөз нәтижені көрсетеді: 写完 — жазып бітіру, 听懂 — тыңдап түсіну, 看懂 — оқып түсіну, 做对 — дұрыс орындау, 写错 — қате жазу. Нәтиже болмаса, 没 қойылады, ал 了 алынады: 我没听懂 — мен түсінбедім. 真 + сын — «шынымен»: 真好！',
      'A second word after the main verb shows the result: 写完 is to finish writing, 听懂 is to understand by ear, 看懂 is to understand what you read, 做对 is to get right, 写错 is to write wrongly. If there is no result, use 没 and drop 了: 我没听懂, I didn’t understand. 真 + adjective means really: 真好！'),
    '这个题你做对了吗？　没有，我做错了。', 'Zhège tí nǐ zuòduì le ma?　Méiyǒu, wǒ zuòcuò le.', l('Ты верно решил это задание?　Нет, я ошибся.', 'Бұл тапсырманы дұрыс орындадың ба?　Жоқ, қателестім.', 'Did you get this question right?　No, I got it wrong.')),
  dialogue('A：你今天考试考得怎么样？\nB：题太多了，我没写完。\nA：题你都看懂了吗？\nB：都看懂了，有两个题我做错了。\nA：没关系，下课我们一起学习吧。\nB：真的吗？太好了！我有很多问题想问你。',
    'A: Nǐ jīntiān kǎoshì kǎo de zěnmeyàng?\nB: Tí tài duō le, wǒ méi xiěwán.\nA: Tí nǐ dōu kàndǒng le ma?\nB: Dōu kàndǒng le, yǒu liǎng ge tí wǒ zuòcuò le.\nA: Méi guānxi, xià kè wǒmen yìqǐ xuéxí ba.\nB: Zhēn de ma? Tài hǎo le! Wǒ yǒu hěn duō wèntí xiǎng wèn nǐ.',
    l('A: Как ты сегодня сдал экзамен?\nB: Заданий слишком много, я не дописал.\nA: Ты понял все задания?\nB: Понял все, в двух заданиях ошибся.\nA: Ничего, давай после урока позанимаемся вместе.\nB: Правда? Отлично! У меня к тебе много вопросов.',
      'A: Бүгін емтиханды қалай тапсырдың?\nB: Тапсырма тым көп, жазып бітірмедім.\nA: Барлық тапсырманы түсіндің бе?\nB: Бәрін түсіндім, екі тапсырмадан қателестім.\nA: Оқасы жоқ, сабақтан кейін бірге оқиық.\nB: Шын ба? Тамаша! Саған қоятын сұрағым көп.',
      'A: How did your exam go today?\nB: There were too many questions, I didn’t finish writing.\nA: Did you understand all the questions?\nB: Yes, all of them, but I got two wrong.\nA: Never mind, let’s study together after class.\nB: Really? Great! I have a lot of questions to ask you.')),
], quiz: quiz([
  match('exam-match', 'study', matchPrompt,
    [['教室', l('классная комната', 'сынып бөлмесі', 'classroom')], ['考试', l('экзамен', 'емтихан', 'exam')], ['铅笔', l('карандаш', 'қарындаш', 'pencil')], ['问题', l('вопрос', 'сұрақ', 'question')]],
    l('教室 — классная комната, 考试 — экзамен, 铅笔 — карандаш, 问题 — вопрос.', '教室 — сынып бөлмесі, 考试 — емтихан, 铅笔 — қарындаш, 问题 — сұрақ.', '教室 is classroom, 考试 is exam, 铅笔 is pencil, 问题 is question.')),
  choice('dong-choice', 'study', 'grammar', l('Как сказать «Я не понял (на слух)»?', '«Мен тыңдап түсінбедім» қалай айтылады?', 'How do you say “I didn’t understand (what I heard)”?'), [['a', '我没听懂。'], ['b', '我听没懂。'], ['c', '我懂没听。']], 'a',
    l('没 стоит перед глаголом с результатом: 没 + 听懂.', '没 нәтижесі бар етістіктің алдында тұрады: 没 + 听懂.', '没 goes before the verb with its result: 没 + 听懂.')),
  order('finish-order', 'study', l('Соберите «Я уже дописал».', '«Мен жазып бітірдім» сөйлемін құрастырыңыз.', 'Build “I have already finished writing”.'), ['我', '已经', '写', '完', '了'],
    l('Результат 完 стоит сразу после глагола: 写完了.', '完 нәтижесі етістіктен кейін бірден тұрады: 写完了.', 'The result 完 comes right after the verb: 写完了.')),
  gap('wrong-gap', 'study', l('«Этот иероглиф написан неправильно»: 这个字写___了。', '«Бұл иероглиф қате жазылған»: 这个字写___了。', '“This character is written wrongly”: 这个字写___了。'), ['错'],
    l('写错 — написать с ошибкой, 写对 — написать верно.', '写错 — қате жазу, 写对 — дұрыс жазу.', '写错 is to write wrongly, 写对 is to write correctly.')),
  input('exam-input', 'study', l('Напишите иероглифами «экзамен».', '«Емтихан» сөзін иероглифпен жазыңыз.', 'Write “exam” in Chinese characters.'), ['考试'],
    l('考试 (kǎoshì) — экзамен.', '考试 (kǎoshì) — емтихан.', '考试 (kǎoshì) is exam.')),
  choice('exam-reading', 'study', 'reading', l('B: 考试有十个题，我做错了两个。 Сколько заданий B сделал верно?', 'B: 考试有十个题，我做错了两个。 B неше тапсырманы дұрыс орындады?', 'B: 考试有十个题，我做错了两个。 How many questions did B get right?'),
    [['2', '2'], ['8', '8'], ['10', '10']], '8',
    l('Всего 10 заданий, 做错了两个 — ошибка в двух: 10 − 2 = 8.', 'Барлығы 10 тапсырма, 做错了两个 — екеуінен қателескен: 10 − 2 = 8.', 'There are 10 questions and 做错了两个 means two were wrong: 10 − 2 = 8.')),
]) } });

// 12. Seasons and weather.
lessons.push({ slug: 'hsk2-seasons', draft: { title: l('Снег и солнце', 'Қар мен күн', 'Snow and sun'), minutes: 15, blocks: [
  goal(l('Цель: рассказать о погоде вчера и сегодня, сделать предположение и отговорить от плохой идеи.', 'Мақсат: кешегі және бүгінгі ауа райы туралы айту, болжам жасау және жаман ойдан қайтару.', 'Goal: talk about the weather yesterday and today, make a guess and advise against something.'),
    '今天可能要下雪。', 'Jīntiān kěnéng yào xià xuě.', l('Сегодня, возможно, пойдёт снег.', 'Бүгін қар жаууы мүмкін.', 'It may snow today.')),
  vocabulary([
    word('雪', 'xuě', 'снег', 'қар', 'snow'),
    word('晴', 'qíng', 'ясный (о погоде)', 'ашық (ауа райы)', 'sunny, clear'),
    word('阴', 'yīn', 'пасмурный', 'бұлтты', 'overcast'),
    word('虽然', 'suīrán', 'хотя', '-са да, дегенмен', 'although'),
    word('但是', 'dànshì', 'но, однако', 'бірақ', 'but'),
    word('去年', 'qùnián', 'прошлый год', 'былтыр', 'last year'),
    word('还', 'hái', 'ещё, всё ещё', 'әлі, тағы', 'still, also'),
    word('长', 'cháng', 'длинный', 'ұзын', 'long'),
    word('可能', 'kěnéng', 'возможно', 'мүмкін', 'maybe, possible'),
    word('别', 'bié', 'не надо, не делай', '-ма/-ме (тыйым)', 'don’t'),
    word('只', 'zhī', 'счётное слово для животных', 'жануарларға арналған есептік сөз', 'measure word for animals'),
    word('它', 'tā', 'он, она, оно (о животных и вещах)', 'ол (жануар, зат туралы)', 'it'),
  ]),
  reading(l('虽然…但是… и 别', '虽然…但是… және 别', '虽然…但是… and 别'),
    l('虽然 вводит уступку, 但是 — главное: 虽然下雪，但是不冷 — хотя идёт снег, не холодно. В отличие от русского, 但是 («но») не пропускают. 别 + глагол — запрет или совет не делать: 别去 — не ходи. 可能 стоит перед глаголом: 他可能在家. 还 — «всё ещё»: 还在下雪. Животных считают словом 只: 一只猫.',
      '虽然 қарсы жағдайды, 但是 негізгі ойды білдіреді: 虽然下雪，但是不冷 — қар жауса да, суық емес. 但是 сөзін түсіріп тастамайды. 别 + етістік — тыйым немесе кеңес: 别去 — барма. 可能 етістіктің алдында тұрады: 他可能在家. 还 — «әлі»: 还在下雪. Жануарларды 只 сөзімен санайды: 一只猫.',
      '虽然 introduces the concession and 但是 the main point: 虽然下雪，但是不冷, although it is snowing, it isn’t cold. Unlike in English, keep both words. 别 + verb means don’t: 别去, don’t go. 可能 goes before the verb: 他可能在家. 还 means still: 还在下雪. Animals are counted with 只: 一只猫.'),
    '虽然路很长，但是我们走得很快。', 'Suīrán lù hěn cháng, dànshì wǒmen zǒu de hěn kuài.', l('Хотя дорога длинная, мы идём быстро.', 'Жол ұзақ болса да, біз жылдам жүріп келеміз.', 'Although the road is long, we are walking fast.')),
  dialogue('A：今天天气怎么样？\nB：阴天，可能要下雪。\nA：昨天还是晴天！你今天别去跑步了。\nB：虽然很冷，但是我还想去。去年下雪的时候我也去了。\nA：你看，门外有一只小猫！\nB：它可能很冷。我去给它买一点儿牛奶。',
    'A: Jīntiān tiānqì zěnmeyàng?\nB: Yīntiān, kěnéng yào xià xuě.\nA: Zuótiān hái shì qíngtiān! Nǐ jīntiān bié qù pǎo bù le.\nB: Suīrán hěn lěng, dànshì wǒ hái xiǎng qù. Qùnián xià xuě de shíhou wǒ yě qù le.\nA: Nǐ kàn, mén wài yǒu yì zhī xiǎo māo!\nB: Tā kěnéng hěn lěng. Wǒ qù gěi tā mǎi yìdiǎnr niúnǎi.',
    l('A: Какая сегодня погода?\nB: Пасмурно, возможно, пойдёт снег.\nA: Вчера ещё было ясно! Не ходи сегодня бегать.\nB: Хотя холодно, я всё равно хочу пойти. В прошлом году, когда шёл снег, я тоже ходил.\nA: Смотри, за дверью котёнок!\nB: Ему, наверное, холодно. Пойду куплю ему немного молока.',
      'A: Бүгін ауа райы қандай?\nB: Бұлтты, қар жаууы мүмкін.\nA: Кеше әлі ашық еді! Бүгін жүгіруге барма.\nB: Суық болса да, барғым келеді. Былтыр қар жауғанда да барғанмын.\nA: Қара, есіктің сыртында кішкентай мысық тұр!\nB: Ол тоңып тұрған болар. Оған аздап сүт сатып алып келейін.',
      'A: What’s the weather like today?\nB: Overcast, it may snow.\nA: Yesterday it was still sunny! Don’t go running today.\nB: Although it’s cold, I still want to go. I went last year when it was snowing too.\nA: Look, there’s a kitten outside the door!\nB: It may be cold. I’ll go and buy it some milk.')),
], quiz: quiz([
  match('weather2-match', 'weather', matchPrompt,
    [['晴', l('ясный', 'ашық', 'sunny')], ['阴', l('пасмурный', 'бұлтты', 'overcast')], ['雪', l('снег', 'қар', 'snow')], ['去年', l('прошлый год', 'былтыр', 'last year')]],
    l('晴 — ясный, 阴 — пасмурный, 雪 — снег, 去年 — прошлый год.', '晴 — ашық, 阴 — бұлтты, 雪 — қар, 去年 — былтыр.', '晴 is sunny, 阴 is overcast, 雪 is snow, 去年 is last year.')),
  choice('but-choice', 'weather', 'grammar', l('Дополните: 虽然他很累，___他去上班了。', 'Толықтырыңыз: 虽然他很累，___他去上班了。', 'Complete: 虽然他很累，___他去上班了。'), [['suoyi', '所以'], ['yinwei', '因为'], ['danshi', '但是']], 'danshi',
    l('虽然 работает в паре с 但是: хотя он устал, он пошёл на работу.', '虽然 сөзі 但是 сөзімен жұп құрайды: ол шаршаса да, жұмысқа барды.', '虽然 pairs with 但是: although he was tired, he went to work.')),
  order('dont-order', 'weather', l('Соберите «Не пей холодную воду».', '«Суық су ішпе» сөйлемін құрастырыңыз.', 'Build “Don’t drink cold water”.'), ['你', '别', '喝', '冷水'],
    l('别 стоит перед глаголом: 别喝.', '别 етістіктің алдында тұрады: 别喝.', '别 goes before the verb: 别喝.')),
  gap('zhi-gap', 'weather', l('«У меня дома две кошки»: 我家有两___猫。', '«Үйімде екі мысық бар»: 我家有两___猫。', '“I have two cats at home”: 我家有两___猫。'), ['只'],
    l('Животных считают словом 只 (zhī).', 'Жануарларды 只 (zhī) сөзімен санайды.', 'Animals are counted with 只 (zhī).')),
  input('long-input', 'weather', l('Напишите иероглифом «длинный».', '«Ұзын» сөзін иероглифпен жазыңыз.', 'Write “long” in Chinese characters.'), ['长'],
    l('长 (cháng) — длинный: 路很长.', '长 (cháng) — ұзын: 路很长.', '长 (cháng) is long: 路很长.')),
  choice('snow-reading', 'weather', 'reading', l('A: 昨天是晴天，今天是阴天，明天可能下雪。 Какая погода сегодня?', 'A: 昨天是晴天，今天是阴天，明天可能下雪。 Бүгін ауа райы қандай?', 'A: 昨天是晴天，今天是阴天，明天可能下雪。 What is the weather like today?'),
    [['clear', l('Ясно', 'Ашық', 'Sunny')], ['cloudy', l('Пасмурно', 'Бұлтты', 'Overcast')], ['snow', l('Снег', 'Қар', 'Snow')]], 'cloudy',
    l('今天是阴天 — сегодня пасмурно.', '今天是阴天 — бүгін бұлтты.', '今天是阴天 means today is overcast.')),
]) } });

// 13. At the office.
lessons.push({ slug: 'hsk2-office', draft: { title: l('На работе', 'Жұмыста', 'At the office'), minutes: 15, blocks: [
  goal(l('Цель: вежливо познакомиться на новом месте работы и рассказать, кто что делает.', 'Мақсат: жаңа жұмыс орнында сыпайы танысу және кім не істейтінін айту.', 'Goal: introduce yourself politely at a new job and say who does what.'),
    '您贵姓？', 'Nín guì xìng?', l('Как ваша фамилия? (вежливо)', 'Тегіңіз кім? (сыпайы)', 'What is your surname? (polite)')),
  vocabulary([
    word('公司', 'gōngsī', 'компания, фирма', 'компания', 'company'),
    word('忙', 'máng', 'занятой', 'қолы бос емес', 'busy'),
    word('开始', 'kāishǐ', 'начинать(ся)', 'бастау, басталу', 'to begin'),
    word('报纸', 'bàozhǐ', 'газета', 'газет', 'newspaper'),
    word('帮助', 'bāngzhù', 'помогать, помощь', 'көмектесу, көмек', 'to help, help'),
    word('就', 'jiù', 'уже, сразу же; именно', 'бірден, ерте; дәл', 'as early as; at once; exactly'),
    word('让', 'ràng', 'просить, велеть; позволять', 'айту, бұйыру; рұқсат беру', 'to ask or make someone do; to let'),
    word('您', 'nín', 'вы (вежливо)', 'сіз (сыпайы)', 'you (polite)'),
    word('大家', 'dàjiā', 'все (люди)', 'бәрі, барлығы', 'everyone'),
    word('姓', 'xìng', 'фамилия; носить фамилию', 'тек; тегі … болу', 'surname; to be surnamed'),
    word('零', 'líng', 'ноль', 'нөл', 'zero'),
  ]),
  reading(l('让, 就 и вежливое 您', '让, 就 және сыпайы 您', '让, 就 and polite 您'),
    l('让 + человек + глагол — «просить, велеть»: 公司让我去北京 — компания направляет меня в Пекин. 就 после времени значит «уже, так рано»: 我六点就起床了 — я уже в шесть встал. О фамилии вежливо спрашивают 您贵姓？ и отвечают 我姓… Номер комнаты читают по цифрам: 203 — 二零三.',
      '让 + адам + етістік — «айту, бұйыру»: 公司让我去北京 — компания мені Бейжіңге жібереді. Уақыттан кейінгі 就 «ерте-ақ» дегенді білдіреді: 我六点就起床了 — мен алтыда-ақ тұрдым. Текті сыпайы сұрау: 您贵姓？ Жауабы: 我姓… Бөлме нөмірін цифрлап оқиды: 203 — 二零三.',
      '让 + person + verb means to ask or have someone do something: 公司让我去北京, the company is sending me to Beijing. 就 after a time means as early as: 我六点就起床了, I was up by six. The polite way to ask a surname is 您贵姓？ and the answer is 我姓… Room numbers are read digit by digit: 203 is 二零三.'),
    '您贵姓？　我姓高。', 'Nín guì xìng?　Wǒ xìng Gāo.', l('Как ваша фамилия?　Моя фамилия Гао.', 'Тегіңіз кім?　Менің тегім — Гао.', 'What is your surname?　My surname is Gao.')),
  dialogue('A：您好！您贵姓？\nB：我姓高，今天开始在你们公司工作。\nA：高先生，您好！您在二零三房间工作。\nB：谢谢。大家几点上班？\nA：九点。我们很忙，八点就开始工作了。\nB：我有很多事情不懂。\nA：没关系，大家都能帮助您。',
    'A: Nín hǎo! Nín guì xìng?\nB: Wǒ xìng Gāo, jīntiān kāishǐ zài nǐmen gōngsī gōngzuò.\nA: Gāo xiānsheng, nín hǎo! Nín zài èr líng sān fángjiān gōngzuò.\nB: Xièxie. Dàjiā jǐ diǎn shàng bān?\nA: Jiǔ diǎn. Wǒmen hěn máng, bā diǎn jiù kāishǐ gōngzuò le.\nB: Wǒ yǒu hěn duō shìqing bù dǒng.\nA: Méi guānxi, dàjiā dōu néng bāngzhù nín.',
    l('A: Здравствуйте! Как ваша фамилия?\nB: Моя фамилия Гао, с сегодняшнего дня я работаю в вашей компании.\nA: Господин Гао, здравствуйте! Вы работаете в комнате 203.\nB: Спасибо. Во сколько все приходят на работу?\nA: В девять. Но мы очень заняты и начали уже в восемь.\nB: Я многого не понимаю.\nA: Ничего, все вам помогут.',
      'A: Сәлеметсіз бе! Тегіңіз кім?\nB: Менің тегім — Гао, бүгіннен бастап сіздердің компанияларыңызда жұмыс істеймін.\nA: Гао мырза, сәлеметсіз бе! Сіз 203-бөлмеде жұмыс істейсіз.\nB: Рақмет. Барлығы жұмысқа сағат нешеде келеді?\nA: Тоғызда. Бірақ жұмысымыз көп, сегізде-ақ бастап кеттік.\nB: Мен көп нәрсені түсінбеймін.\nA: Оқасы жоқ, бәрі сізге көмектеседі.',
      'A: Hello! What is your surname?\nB: My surname is Gao, I start work at your company today.\nA: Hello, Mr. Gao! You are working in room 203.\nB: Thank you. What time does everyone start?\nA: At nine. But we are very busy and started as early as eight.\nB: There is a lot I don’t understand.\nA: That’s all right, everyone can help you.')),
], quiz: quiz([
  match('office-match', 'people', matchPrompt,
    [['公司', l('компания', 'компания', 'company')], ['报纸', l('газета', 'газет', 'newspaper')], ['帮助', l('помогать', 'көмектесу', 'to help')], ['开始', l('начинать', 'бастау', 'to begin')]],
    l('公司 — компания, 报纸 — газета, 帮助 — помогать, 开始 — начинать.', '公司 — компания, 报纸 — газет, 帮助 — көмектесу, 开始 — бастау.', '公司 is company, 报纸 is newspaper, 帮助 is to help, 开始 is to begin.')),
  choice('rang-choice', 'people', 'grammar', l('Как сказать «Мама велит мне отдыхать»?', '«Анам маған демал дейді» қалай айтылады?', 'How do you say “Mum tells me to rest”?'), [['a', '妈妈我让休息。'], ['b', '让妈妈我休息。'], ['c', '妈妈让我休息。']], 'c',
    l('Порядок: кто + 让 + кого + глагол.', 'Реті: кім + 让 + кімге + етістік.', 'The order is who + 让 + whom + verb.')),
  order('send-order', 'people', l('Соберите «Компания направляет его работать в Пекин».', '«Компания оны Бейжіңге жұмысқа жібереді» сөйлемін құрастырыңыз.', 'Build “The company is sending him to work in Beijing”.'), ['公司', '让', '他', '去北京', '工作'],
    l('让 + человек + действия по порядку: 去北京 + 工作.', '让 + адам + рет-ретімен әрекеттер: 去北京 + 工作.', '让 + person + actions in sequence: 去北京 + 工作.')),
  gap('jiu-gap', 'people', l('Впишите один иероглиф: «Я встал уже в шесть (так рано)»: 我六点___起床了。', 'Бір иероглиф жазыңыз: «Мен алтыда-ақ тұрдым»: 我六点___起床了。', 'Fill in one character: “I was up as early as six”: 我六点___起床了。'), ['就'],
    l('就 после времени показывает, что это рано.', 'Уақыттан кейінгі 就 оның ерте екенін көрсетеді.', '就 after a time shows that it is early.')),
  input('busy-input', 'people', l('Напишите иероглифом «занятой».', '«Қолы бос емес» сөзін иероглифпен жазыңыз.', 'Write “busy” in Chinese characters.'), ['忙'],
    l('忙 (máng) — занятой: 我很忙.', '忙 (máng) — қолы бос емес: 我很忙.', '忙 (máng) is busy: 我很忙.')),
  choice('room-reading', 'people', 'reading', l('A: 我在二零三房间，高小姐在二零五房间。 В какой комнате госпожа Гао?', 'A: 我在二零三房间，高小姐在二零五房间。 Гао ханым қай бөлмеде?', 'A: 我在二零三房间，高小姐在二零五房间。 Which room is Miss Gao in?'),
    [['205', '205'], ['203', '203'], ['250', '250']], '205',
    l('二零五 — 205: цифры читаются по одной.', '二零五 — 205: цифрлар бір-бірлеп оқылады.', '二零五 is 205: digits are read one by one.')),
]) } });

// 14. Experience and impressions.
lessons.push({ slug: 'hsk2-experience', draft: { title: l('Впечатления', 'Әсерлер', 'Experiences'), minutes: 15, blocks: [
  goal(l('Цель: рассказать, где вы бывали и что пробовали, и поделиться мнением.', 'Мақсат: қайда болғаныңызды және не істеп көргеніңізді айту, пікіріңізді білдіру.', 'Goal: say where you have been and what you have tried, and give your opinion.'),
    '你去过北京吗？', 'Nǐ qùguo Běijīng ma?', l('Ты бывал в Пекине?', 'Сен Бейжіңде болып көрдің бе?', 'Have you been to Beijing?')),
  vocabulary([
    word('唱歌', 'chàng gē', 'петь', 'ән айту', 'to sing'),
    word('跳舞', 'tiào wǔ', 'танцевать', 'билеу', 'to dance'),
    word('玩', 'wán', 'играть, развлекаться', 'ойнау, көңіл көтеру', 'to play, to have fun'),
    word('觉得', 'juéde', 'считать, думать', 'деп ойлау, санау', 'to think, to feel'),
    word('过', 'guo', 'частица: был такой опыт', 'бұрын болған тәжірибені білдіретін көмекші сөз', 'particle for past experience'),
    word('次', 'cì', 'раз', 'рет', 'time (occurrence)'),
    word('第一', 'dì yī', 'первый', 'бірінші', 'first'),
    word('意思', 'yìsi', 'смысл, значение', 'мағына', 'meaning'),
    word('可以', 'kěyǐ', 'можно, мочь', 'болады, мүмкін', 'may, can'),
    word('最', 'zuì', 'самый, больше всего', 'ең', 'most'),
    word('洗', 'xǐ', 'мыть, стирать', 'жуу', 'to wash'),
    word('笑', 'xiào', 'смеяться, улыбаться', 'күлу', 'to laugh, to smile'),
  ]),
  reading(l('Опыт: глагол + 过', 'Тәжірибе: етістік + 过', 'Experience: verb + 过'),
    l('Глагол + 过 говорит, что такое уже бывало: 我去过北京 — я бывал в Пекине. Отрицание — 没 + глагол + 过: 我没去过. Сколько раз — после глагола: 去过两次. 第一次 — первый раз. 有意思 — интересный (буквально «имеет смысл»). 最 — «самый»: 最好 — самый хороший, 我最喜欢 — больше всего люблю. 可以 — «можно»: 我可以进来吗？',
      'Етістік + 过 мұндай жағдай бұрын болғанын білдіреді: 我去过北京 — мен Бейжіңде болғанмын. Болымсыз түрі — 没 + етістік + 过: 我没去过. Неше рет екені етістіктен кейін айтылады: 去过两次. 第一次 — бірінші рет. 有意思 — қызықты. 最 — «ең»: 最好 — ең жақсы, 我最喜欢 — бәрінен де жақсы көремін. 可以 — «болады»: 我可以进来吗？',
      'Verb + 过 says that something has happened before: 我去过北京, I have been to Beijing. The negative is 没 + verb + 过: 我没去过. The number of times follows the verb: 去过两次. 第一次 is the first time. 有意思 means interesting. 最 means most: 最好 is best, 我最喜欢 is I like most. 可以 means may: 我可以进来吗？'),
    '你看过这个电影吗？　看过，我觉得很有意思。', 'Nǐ kànguo zhège diànyǐng ma?　Kànguo, wǒ juéde hěn yǒu yìsi.', l('Ты видел этот фильм?　Видел, по-моему, очень интересный.', 'Бұл фильмді көрдің бе?　Көрдім, меніңше, өте қызықты.', 'Have you seen this film?　Yes, I think it’s very interesting.')),
  dialogue('A：你去过北京吗？\nB：去过两次。第一次是去年。\nA：你觉得北京怎么样？\nB：非常有意思！我们在那儿唱歌，跳舞，玩得很高兴。\nA：我还没去过。\nB：我们可以一起去玩。你最想看什么？\nA：我都想看！',
    'A: Nǐ qùguo Běijīng ma?\nB: Qùguo liǎng cì. Dì yī cì shì qùnián.\nA: Nǐ juéde Běijīng zěnmeyàng?\nB: Fēicháng yǒu yìsi! Wǒmen zài nàr chàng gē, tiào wǔ, wán de hěn gāoxìng.\nA: Wǒ hái méi qùguo.\nB: Wǒmen kěyǐ yìqǐ qù wán. Nǐ zuì xiǎng kàn shénme?\nA: Wǒ dōu xiǎng kàn!',
    l('A: Ты бывал в Пекине?\nB: Был два раза. Первый раз — в прошлом году.\nA: Как тебе Пекин?\nB: Очень интересно! Мы там пели, танцевали, отлично повеселились.\nA: Я ещё не был.\nB: Мы можем съездить вместе. Что ты больше всего хочешь посмотреть?\nA: Хочу посмотреть всё!',
      'A: Сен Бейжіңде болып көрдің бе?\nB: Екі рет болдым. Бірінші рет — былтыр.\nA: Бейжің саған қалай?\nB: Өте қызықты! Біз онда ән айтып, билеп, көңілді уақыт өткіздік.\nA: Мен әлі болған жоқпын.\nB: Бірге баруымызға болады. Ең алдымен нені көргің келеді?\nA: Бәрін көргім келеді!',
      'A: Have you been to Beijing?\nB: Twice. The first time was last year.\nA: What do you think of Beijing?\nB: Very interesting! We sang and danced there and had a great time.\nA: I haven’t been yet.\nB: We can go together. What do you most want to see?\nA: I want to see everything!')),
], quiz: quiz([
  match('fun-match', 'hobbies', matchPrompt,
    [['唱歌', l('петь', 'ән айту', 'to sing')], ['跳舞', l('танцевать', 'билеу', 'to dance')], ['洗', l('мыть', 'жуу', 'to wash')], ['笑', l('смеяться', 'күлу', 'to laugh')]],
    l('唱歌 — петь, 跳舞 — танцевать, 洗 — мыть, 笑 — смеяться.', '唱歌 — ән айту, 跳舞 — билеу, 洗 — жуу, 笑 — күлу.', '唱歌 is to sing, 跳舞 is to dance, 洗 is to wash, 笑 is to laugh.')),
  choice('guo-choice', 'hobbies', 'grammar', l('Как сказать «Я не бывал в Пекине»?', '«Мен Бейжіңде болған емеспін» қалай айтылады?', 'How do you say “I have never been to Beijing”?'), [['a', '我不去过北京。'], ['b', '我没去过北京。'], ['c', '我去没过北京。']], 'b',
    l('Отрицание опыта — 没 + глагол + 过.', 'Тәжірибенің болымсыз түрі — 没 + етістік + 过.', 'The negative of experience is 没 + verb + 过.')),
  order('first-order', 'hobbies', l('Соберите «Я в первый раз лечу на самолёте».', '«Мен бірінші рет ұшаққа отырдым» сөйлемін құрастырыңыз.', 'Build “This is my first time on a plane”.'), ['我', '是', '第一次', '坐', '飞机'],
    l('第一次 стоит перед глаголом: 第一次坐飞机.', '第一次 етістіктің алдында тұрады: 第一次坐飞机.', '第一次 goes before the verb: 第一次坐飞机.')),
  gap('most-gap', 'hobbies', l('«Больше всего я люблю петь»: 我___喜欢唱歌。', '«Мен ән айтуды бәрінен де жақсы көремін»: 我___喜欢唱歌。', '“I like singing most of all”: 我___喜欢唱歌。'), ['最'],
    l('最 (zuì) — самый, больше всего.', '最 (zuì) — ең, бәрінен де.', '最 (zuì) means most.')),
  input('think-input', 'hobbies', l('Напишите иероглифами «считать, думать» (о мнении).', '«Деп ойлау, санау» (пікір туралы) сөзін иероглифпен жазыңыз.', 'Write “to think” (have an opinion) in Chinese characters.'), ['觉得'],
    l('觉得 (juéde) вводит мнение: 我觉得很好.', '觉得 (juéde) пікірді білдіреді: 我觉得很好.', '觉得 (juéde) introduces an opinion: 我觉得很好.')),
  choice('times-reading', 'hobbies', 'reading', l('B: 这个电影我看过三次，非常有意思。 Сколько раз B смотрел фильм?', 'B: 这个电影我看过三次，非常有意思。 B фильмді неше рет көрген?', 'B: 这个电影我看过三次，非常有意思。 How many times has B seen the film?'),
    [['never', l('Ни разу', 'Бірде-бір рет', 'Never')], ['once', l('Один раз', 'Бір рет', 'Once')], ['three', l('Три раза', 'Үш рет', 'Three times')]], 'three',
    l('看过三次 — смотрел три раза.', '看过三次 — үш рет көрген.', '看过三次 means has seen it three times.')),
]) } });

// Module 3 test: 10 questions over lessons 11–14.
const pick = (slug, id) => structuredClone(lessons.find(x => x.slug === slug).draft.quiz.questions.find(q => q.id === id));
lessons.push({ slug: 'hsk2-module3-test', draft: { title: l('Итоговый тест: HSK 2, модуль 3', 'Қорытынды тест: HSK 2, 3-модуль', 'Final quiz: HSK 2, module 3'), minutes: 15, blocks: [
  reading(l('Перед тестом', 'Тест алдында', 'Before the quiz'),
    l('В тесте 10 заданий по урокам 11–14 раздела HSK 2: экзамен, погода, работа и впечатления. Для зачёта нужно 8 верных ответов (80%). После этого модуля вы прошли все 150 новых слов списка HSK 2 (2015). Это тест учебного модуля, не экзамен HSK 2.',
      'Тестте HSK 2 бөлімінің 11–14 сабақтары бойынша 10 тапсырма бар: емтихан, ауа райы, жұмыс және әсерлер. Өту үшін 8 дұрыс жауап (80%) қажет. Осы модульден кейін HSK 2 (2015) тізіміндегі 150 жаңа сөздің бәрін өтесіз. Бұл HSK 2 емтиханы емес, оқу модулінің тесті.',
      'The quiz has 10 questions on lessons 11–14 of the HSK 2 section: exam, weather, work and experiences. You need 8 correct answers (80%) to pass. After this module you have covered all 150 new words of the HSK 2 (2015) list. This is a module quiz, not an HSK 2 exam.'),
    '加油！', 'Jiāyóu!', l('Удачи!', 'Сәттілік!', 'Good luck!')),
], quiz: { kind: 'module', passPercent: 80, questions: [
  pick('hsk2-exam', 'dong-choice'), pick('hsk2-exam', 'finish-order'), pick('hsk2-exam', 'wrong-gap'),
  pick('hsk2-seasons', 'but-choice'), pick('hsk2-seasons', 'dont-order'),
  pick('hsk2-office', 'rang-choice'), pick('hsk2-office', 'jiu-gap'),
  pick('hsk2-experience', 'guo-choice'), pick('hsk2-experience', 'most-gap'), pick('hsk2-experience', 'times-reading'),
] } } });

await writeModule('docs/hsk2-content/module3.json', 'hsk2-main', lessons);
