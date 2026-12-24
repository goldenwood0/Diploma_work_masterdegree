// Japanese kana course: hiragana (6 lessons and a test) and katakana (4 lessons and a test).
// Offline content only: writes docs/ja-content/*.json after schema validation; never touches the database.
// DRAFT: needs a teacher's review of Japanese and ru/kk/en (Kazakh was not written by a native speaker).
// Usage (after server:build): node scripts/ja-kana.mjs
import { l, quiz, reading, writeModule, goal } from './lesson-kit.mjs';
import { kanaTask, sign, signs, soundTask, soundsMatch, w, wordsBlock, writeTask } from './ja-kit.mjs';

const lesson = (slug, minutes, title, blocks, questions) => ({ slug, draft: { title, minutes, blocks, quiz: quiz(questions) } });
const test = (slug, title, block, questions) => ({ slug, draft: { title, minutes: 10, blocks: [block], quiz: { kind: 'module', passPercent: 80, questions } } });
// "あ a 安" triples → signs with the Chinese characters they come from.
const set = text => signs(text.trim().split(/\s*\/\s*/).map(item => sign(...item.trim().split(' '))));

const hiragana = [
  lesson('ja-hiragana-1', 15, l('Хирагана: あ и か', 'Хирагана: あ және か', 'Hiragana: あ and か'), [
    goal(l('В японском три вида письма. Хирагана и катакана — слоговые азбуки по 46 знаков: один знак — один слог. Кандзи — иероглифы, пришедшие из Китая. Начинаем с хираганы: ею записывают японские слова и окончания. Знаки хираганы произошли от китайских иероглифов, написанных скорописью: あ — это упрощённое 安.',
      'Жапон тілінде жазудың үш түрі бар. Хирагана мен катакана — әрқайсысында 46 таңбасы бар буындық әліпбилер: бір таңба — бір буын. Кандзи — Қытайдан келген иероглифтер. Хираганадан бастаймыз: онымен жапон сөздері мен жалғаулар жазылады. Хирагана таңбалары жылдам жазылған қытай иероглифтерінен шыққан: あ — 安 иероглифінің ықшамдалған түрі.',
      'Japanese uses three scripts. Hiragana and katakana are syllabaries of 46 characters each: one character is one syllable. Kanji are characters that came from China. We start with hiragana, used for Japanese words and endings. Hiragana grew out of Chinese characters written in a cursive hand: あ is a simplified 安.'),
      'あいうえお', 'a i u e o', l('Пять гласных', 'Бес дауысты дыбыс', 'The five vowels')),
    set('あ a 安/い i 以/う u 宇/え e 衣/お o 於/か ka 加/き ki 幾/く ku 久/け ke 計/こ ko 己'),
    reading(l('Как читать', 'Қалай оқу керек', 'How to read'),
      l('Гласные звучат коротко и чётко. う — без округления губ. え ближе к «э». Второй ряд — «к» плюс те же пять гласных в том же порядке: ka, ki, ku, ke, ko. Весь алфавит построен так же, поэтому учите знаки рядами.',
        'Дауысты дыбыстар қысқа әрі анық айтылады. う дыбысында ерін дөңгеленбейді. え «э» дыбысына жақын. Екінші қатар — «к» және сол бес дауысты сол ретпен: ka, ki, ku, ke, ko. Бүкіл әліпби осылай құрылған, сондықтан таңбаларды қатарымен жаттаңыз.',
        'Vowels are short and clear. う is said without rounding the lips. The second row is “k” plus the same five vowels in the same order: ka, ki, ku, ke, ko. The whole syllabary works this way, so learn it row by row.'),
      'かきくけこ', 'ka ki ku ke ko', l('Ряд «ка»', '«Ка» қатары', 'The “ka” row')),
    wordsBlock(w('いえ', 'ie', 'дом', 'үй', 'house'), w('えき', 'eki', 'станция, вокзал', 'станция, вокзал', 'station'), w('かお', 'kao', 'лицо', 'бет, жүз', 'face'), w('あき', 'aki', 'осень', 'күз', 'autumn'), w('いけ', 'ike', 'пруд', 'тоған', 'pond')),
  ], [
    soundsMatch('h1-match', [['あ', 'a'], ['お', 'o'], ['け', 'ke'], ['き', 'ki']]),
    soundTask('h1-u', 'う', 'u', ['i', 'e', 'ku']), soundTask('h1-ko', 'こ', 'ko', ['ka', 'ke', 'i']),
    kanaTask('h1-ku', 'ku', 'く', ['こ', 'け', 'う']),
    writeTask('h1-house', undefined, l('дом', 'үй', 'house'), ['いえ'], 'ie'),
    writeTask('h1-station', undefined, l('станция', 'станция', 'station'), ['えき'], 'eki'),
  ]),
  lesson('ja-hiragana-2', 15, l('Хирагана: さ и た', 'Хирагана: さ және た', 'Hiragana: さ and た'), [
    set('さ sa 左/し shi 之/す su 寸/せ se 世/そ so 曽/た ta 太/ち chi 知/つ tsu 川/て te 天/と to 止'),
    reading(l('Три особых слога', 'Үш ерекше буын', 'Three special syllables'),
      l('Ряды «са» и «та» почти правильные, но し читается shi, ち — chi, つ — tsu. Похожие знаки: さ и ち смотрят в разные стороны, さ и き отличаются числом поперечных черт (у き их две). す на конце слова часто звучит почти как «с»: です — «дэс».',
        '«Са» және «та» қатарлары ережеге сай, тек し — shi, ち — chi, つ — tsu деп оқылады. Ұқсас таңбалар: さ мен ち екі жаққа қарайды, さ мен き көлденең сызықтарының санымен ерекшеленеді (き таңбасында екеу). Сөз соңындағы す көбіне «с» сияқты естіледі: です — «дэс».',
        'The “sa” and “ta” rows are regular except し shi, ち chi and つ tsu. Look-alikes: さ and ち face opposite ways; き has two crossbars and さ has one. す at the end of a word often sounds like a plain “s”: です is “des”.'),
      'さしすせそ\nたちつてと', 'sa shi su se so\nta chi tsu te to', l('Ряды «са» и «та»', '«Са» және «та» қатарлары', 'The “sa” and “ta” rows')),
    wordsBlock(w('すし', 'sushi', 'суши', 'суши', 'sushi'), w('いす', 'isu', 'стул', 'орындық', 'chair'), w('くつ', 'kutsu', 'обувь', 'аяқ киім', 'shoes'), w('ちかてつ', 'chikatetsu', 'метро', 'метро', 'subway'), w('そと', 'soto', 'снаружи, улица', 'сырт, дала', 'outside'), w('あした', 'ashita', 'завтра', 'ертең', 'tomorrow')),
  ], [
    soundsMatch('h2-match', [['し', 'shi'], ['つ', 'tsu'], ['ち', 'chi'], ['せ', 'se']]),
    soundTask('h2-sa', 'さ', 'sa', ['chi', 'ki', 'ta']), soundTask('h2-te', 'て', 'te', ['to', 'so', 'tsu']),
    kanaTask('h2-chi', 'chi', 'ち', ['さ', 'き', 'た']),
    writeTask('h2-sushi', undefined, l('суши', 'суши', 'sushi'), ['すし'], 'sushi'),
    writeTask('h2-tomorrow', undefined, l('завтра', 'ертең', 'tomorrow'), ['あした'], 'ashita'),
  ]),
  lesson('ja-hiragana-3', 15, l('Хирагана: な и は', 'Хирагана: な және は', 'Hiragana: な and は'), [
    set('な na 奈/に ni 仁/ぬ nu 奴/ね ne 祢/の no 乃/は ha 波/ひ hi 比/ふ fu 不/へ he 部/ほ ho 保'),
    reading(l('は и へ в роли частиц', 'は және へ шылау ретінде', 'は and へ as particles'),
      l('ふ — средний звук между «фу» и «ху». Запомните заранее: когда は стоит после слова как частица темы, она читается wa, а частица направления へ читается e. У ぬ и ね справа петля, у ほ слева то же, что у は, но справа на одну черту больше.',
        'ふ — «фу» мен «ху» арасындағы дыбыс. Алдын ала есте сақтаңыз: は сөзден кейін тақырып шылауы болып тұрса, wa деп оқылады, ал бағыт шылауы へ — e деп оқылады. ぬ мен ね таңбаларының оң жағында ілмек бар, ほ таңбасының оң жағында は таңбасынан бір сызық артық.',
        'ふ is between “fu” and “hu”. Remember in advance: when は follows a word as the topic particle it is read wa, and the direction particle へ is read e. ぬ and ね end with a loop; ほ has one more stroke on the right than は.'),
      'なにぬねの\nはひふへほ', 'na ni nu ne no\nha hi fu he ho', l('Ряды «на» и «ха»', '«На» және «ха» қатарлары', 'The “na” and “ha” rows')),
    wordsBlock(w('ねこ', 'neko', 'кошка', 'мысық', 'cat'), w('いぬ', 'inu', 'собака', 'ит', 'dog'), w('なつ', 'natsu', 'лето', 'жаз', 'summer'), w('はな', 'hana', 'цветок', 'гүл', 'flower'), w('ひと', 'hito', 'человек', 'адам', 'person'), w('ふね', 'fune', 'корабль', 'кеме', 'ship'), w('ほし', 'hoshi', 'звезда', 'жұлдыз', 'star')),
  ], [
    soundsMatch('h3-match', [['ぬ', 'nu'], ['ね', 'ne'], ['は', 'ha'], ['ほ', 'ho']]),
    soundTask('h3-no', 'の', 'no', ['nu', 'to', 'ne']), soundTask('h3-fu', 'ふ', 'fu', ['hi', 'he', 'ho']),
    kanaTask('h3-ni', 'ni', 'に', ['た', 'は', 'な']),
    writeTask('h3-cat', undefined, l('кошка', 'мысық', 'cat'), ['ねこ'], 'neko'),
    writeTask('h3-flower', undefined, l('цветок', 'гүл', 'flower'), ['はな'], 'hana'),
  ]),
  lesson('ja-hiragana-4', 20, l('Хирагана: от ま до ん', 'Хирагана: ま-дан ん-ға дейін', 'Hiragana: from ま to ん'), [
    set('ま ma 末/み mi 美/む mu 武/め me 女/も mo 毛/や ya 也/ゆ yu 由/よ yo 与/ら ra 良/り ri 利/る ru 留/れ re 礼/ろ ro 呂/わ wa 和/を o 遠/ん n 无'),
    reading(l('を и ん', 'を және ん', 'を and ん'),
      l('を читается o и встречается только как частица прямого дополнения. ん — единственный согласный без гласной, слово с него не начинается. Японское r — короткий удар языка, между русскими «р» и «л». Похожие пары: る с петлёй и ろ без петли; わ, れ и ね отличаются концовкой; め и ぬ — у ぬ петля.',
        'を — o деп оқылады және тек тура толықтауыш шылауы ретінде кездеседі. ん — дауыстысыз жалғыз дыбыс, сөз одан басталмайды. Жапонның r дыбысы — «р» мен «л» арасындағы тілдің қысқа соғылуы. Ұқсас таңбалар: る — ілмекпен, ろ — ілмексіз; わ, れ, ね соңымен ерекшеленеді; め мен ぬ — ぬ таңбасында ілмек бар.',
        'を is read o and appears only as the object particle. ん is the only consonant without a vowel, and no word starts with it. Japanese r is a quick tap between “r” and “l”. Look-alikes: る has a loop and ろ does not; わ, れ and ね differ in the ending; ぬ is め with a loop.'),
      'まみむめも\nやゆよ\nらりるれろ\nわをん', 'ma mi mu me mo\nya yu yo\nra ri ru re ro\nwa o n', l('Последние ряды', 'Соңғы қатарлар', 'The last rows')),
    wordsBlock(w('やま', 'yama', 'гора', 'тау', 'mountain'), w('ゆき', 'yuki', 'снег', 'қар', 'snow'), w('さくら', 'sakura', 'сакура, вишня', 'сакура, шие', 'cherry blossom'), w('ほん', 'hon', 'книга', 'кітап', 'book'), w('よる', 'yoru', 'ночь', 'түн', 'night'), w('にほん', 'nihon', 'Япония', 'Жапония', 'Japan'), w('わたし', 'watashi', 'я', 'мен', 'I')),
  ], [
    soundsMatch('h4-match', [['る', 'ru'], ['ろ', 'ro'], ['れ', 're'], ['わ', 'wa']]),
    soundTask('h4-me', 'め', 'me', ['nu', 'mo', 'no']), soundTask('h4-yu', 'ゆ', 'yu', ['ya', 'yo', 'wa']),
    kanaTask('h4-n', 'n', 'ん', ['を', 'り', 'も']),
    writeTask('h4-mountain', undefined, l('гора', 'тау', 'mountain'), ['やま'], 'yama'),
    writeTask('h4-japan', undefined, l('Япония', 'Жапония', 'Japan'), ['にほん'], 'nihon'),
  ]),
  lesson('ja-hiragana-5', 15, l('Звонкие слоги: が и ぱ', 'Ұяң буындар: が және ぱ', 'Voiced syllables: が and ぱ'), [
    reading(l('Две чёрточки и кружок', 'Екі сызықша және дөңгелек', 'Two dashes and a circle'),
      l('Новых знаков учить почти не нужно. Две чёрточки ゛ делают согласный звонким: か ka → が ga, さ sa → ざ za, た ta → だ da, は ha → ば ba. Кружок ゜ бывает только у ряда は: ぱ pa. Исключения: じ и ぢ читаются ji, ず и づ — zu; почти всегда пишут じ и ず.',
        'Жаңа таңбаларды жаттаудың қажеті жоқтың қасы. Екі сызықша ゛ дауыссыз дыбысты ұяң етеді: か ka → が ga, さ sa → ざ za, た ta → だ da, は ha → ば ba. Дөңгелек ゜ тек は қатарында болады: ぱ pa. Ерекшелік: じ мен ぢ — ji, ず мен づ — zu деп оқылады; әрдайым дерлік じ және ず жазылады.',
        'There is almost nothing new to memorise. Two dashes ゛ make the consonant voiced: か ka → が ga, さ sa → ざ za, た ta → だ da, は ha → ば ba. The circle ゜ is used only in the は row: ぱ pa. Exceptions: じ and ぢ are both ji, ず and づ both zu; じ and ず are the usual spellings.'),
      'が ぎ ぐ げ ご\nざ じ ず ぜ ぞ\nだ ぢ づ で ど\nば び ぶ べ ぼ\nぱ ぴ ぷ ぺ ぽ', 'ga gi gu ge go\nza ji zu ze zo\nda ji zu de do\nba bi bu be bo\npa pi pu pe po', l('Звонкие ряды и ряд «па»', 'Ұяң қатарлар және «па» қатары', 'Voiced rows and the “pa” row')),
    set('が ga/ぎ gi/ぐ gu/げ ge/ご go/ざ za/じ ji/ず zu/ぜ ze/ぞ zo/だ da/で de/ど do/ば ba/び bi/ぶ bu/べ be/ぼ bo/ぱ pa/ぴ pi/ぷ pu/ぺ pe/ぽ po'),
    wordsBlock(w('かぎ', 'kagi', 'ключ', 'кілт', 'key'), w('みず', 'mizu', 'вода', 'су', 'water'), w('ともだち', 'tomodachi', 'друг', 'дос', 'friend'), w('かぞく', 'kazoku', 'семья', 'отбасы', 'family'), w('てがみ', 'tegami', 'письмо', 'хат', 'letter'), w('えんぴつ', 'enpitsu', 'карандаш', 'қарындаш', 'pencil')),
  ], [
    soundsMatch('h5-match', [['が', 'ga'], ['だ', 'da'], ['ば', 'ba'], ['ぱ', 'pa']]),
    soundTask('h5-ji', 'じ', 'ji', ['shi', 'gi', 'chi']), soundTask('h5-po', 'ぽ', 'po', ['ho', 'bo', 'pa']),
    kanaTask('h5-zu', 'zu', 'ず', ['す', 'ぐ', 'ぞ']),
    writeTask('h5-water', undefined, l('вода', 'су', 'water'), ['みず'], 'mizu'),
    writeTask('h5-friend', undefined, l('друг', 'дос', 'friend'), ['ともだち'], 'tomodachi'),
  ]),
  lesson('ja-hiragana-6', 15, l('Сочетания, удвоение и долгота', 'Тіркестер, қосарлану және созылыңқылық', 'Combinations, double consonants and long vowels'), [
    reading(l('Маленькие ゃ ゅ ょ', 'Кіші ゃ ゅ ょ', 'Small ゃ ゅ ょ'),
      l('Маленькие ゃ, ゅ, ょ сливаются со знаком ряда «и»: き + ゃ = きゃ kya — один слог, а きや kiya — два. Так же: しゃ sha, ちゃ cha, じゃ ja, にゃ nya, ひゃ hya, みゃ mya, りゃ rya, ぎゃ gya, びゃ bya, ぴゃ pya.',
        'Кіші ゃ, ゅ, ょ «и» қатарындағы таңбамен бірігеді: き + ゃ = きゃ kya — бір буын, ал きや kiya — екі буын. Сол сияқты: しゃ sha, ちゃ cha, じゃ ja, にゃ nya, ひゃ hya, みゃ mya, りゃ rya, ぎゃ gya, びゃ bya, ぴゃ pya.',
        'Small ゃ, ゅ, ょ merge with an “i” syllable: き + ゃ = きゃ kya is one syllable, while きや kiya is two. Likewise しゃ sha, ちゃ cha, じゃ ja, にゃ nya, ひゃ hya, みゃ mya, りゃ rya, ぎゃ gya, びゃ bya, ぴゃ pya.'),
      'きゃ きゅ きょ\nしゃ しゅ しょ\nちゃ ちゅ ちょ', 'kya kyu kyo\nsha shu sho\ncha chu cho', l('Примеры сочетаний', 'Тіркес мысалдары', 'Example combinations')),
    reading(l('Маленькая っ и долгие гласные', 'Кіші っ және созылыңқы дауыстылар', 'Small っ and long vowels'),
      l('Маленькая っ — пауза, она удваивает следующий согласный: きて kite «приходи», きって kitte «марка». Долгий гласный пишут ещё одним знаком: あ после «а», い после «и», う после «у»; долгое «о» обычно пишут через う: とう tō, долгое «э» — через い: せんせい sensei. Долгота меняет смысл: おばさん obasan «тётя», おばあさん obāsan «бабушка».',
        'Кіші っ — кідіріс, ол келесі дауыссызды қосарлайды: きて kite «кел», きって kitte «марка». Созылыңқы дауысты тағы бір таңбамен жазылады: «а»-дан кейін あ, «и»-ден кейін い, «у»-дан кейін う; созылыңқы «о» әдетте う арқылы: とう tō, созылыңқы «э» い арқылы: せんせい sensei. Созылыңқылық мағынаны өзгертеді: おばさん obasan «тәте», おばあさん obāsan «әже».',
        'Small っ is a pause that doubles the next consonant: きて kite “come”, きって kitte “stamp”. A long vowel takes one more character: あ after a, い after i, う after u; long o is usually written with う: とう tō, long e with い: せんせい sensei. Length changes meaning: おばさん obasan “aunt”, おばあさん obāsan “grandmother”.'),
      'おばさん\nおばあさん', 'obasan\nobāsan', l('тётя\nбабушка', 'тәте\nәже', 'aunt\ngrandmother')),
    wordsBlock(w('きって', 'kitte', 'почтовая марка', 'пошта маркасы', 'postage stamp'), w('がっこう', 'gakkō', 'школа', 'мектеп', 'school'), w('せんせい', 'sensei', 'учитель', 'мұғалім', 'teacher'), w('おちゃ', 'ocha', 'чай', 'шай', 'tea'), w('きょう', 'kyō', 'сегодня', 'бүгін', 'today'), w('びょういん', 'byōin', 'больница', 'аурухана', 'hospital'), w('おばあさん', 'obāsan', 'бабушка', 'әже', 'grandmother')),
  ], [
    soundsMatch('h6-match', [['しゃ', 'sha'], ['ちょ', 'cho'], ['きゅ', 'kyu'], ['じゃ', 'ja']]),
    soundTask('h6-ocha', 'おちゃ', 'ocha', ['ochiya', 'otsuya', 'osha']), soundTask('h6-kitte', 'きって', 'kitte', ['kitsute', 'kite', 'kitto']),
    kanaTask('h6-kyo', 'kyo', 'きょ', ['きよ', 'きゅ', 'しょ']),
    writeTask('h6-school', undefined, l('школа', 'мектеп', 'school'), ['がっこう'], 'gakkō'),
    writeTask('h6-today', undefined, l('сегодня', 'бүгін', 'today'), ['きょう'], 'kyō'),
  ]),
  test('ja-hiragana-test', l('Тест: хирагана', 'Тест: хирагана', 'Test: hiragana'),
    reading(l('Вся хирагана', 'Барлық хирагана', 'All hiragana'),
      l('Прочитайте таблицу вслух по рядам. Знаки, на которых споткнулись, повторите в уроках. Затем пройдите тест.', 'Кестені қатарымен дауыстап оқыңыз. Қиналған таңбаларды сабақтардан қайталаңыз. Содан кейін тест тапсырыңыз.', 'Read the table aloud row by row. Review the characters you stumble on, then take the test.'),
      'あいうえお かきくけこ\nさしすせそ たちつてと\nなにぬねの はひふへほ\nまみむめも や ゆ よ\nらりるれろ わ を ん', 'a i u e o, ka ki ku ke ko\nsa shi su se so, ta chi tsu te to\nna ni nu ne no, ha hi fu he ho\nma mi mu me mo, ya yu yo\nra ri ru re ro, wa o n', l('46 знаков', '46 таңба', '46 characters')), [
      soundsMatch('ht-match1', [['さ', 'sa'], ['ち', 'chi'], ['き', 'ki'], ['ら', 'ra']]),
      soundsMatch('ht-match2', [['ぬ', 'nu'], ['め', 'me'], ['ね', 'ne'], ['れ', 're']]),
      soundTask('ht-tsu', 'つ', 'tsu', ['shi', 'su', 'ku']), soundTask('ht-ho', 'ほ', 'ho', ['ha', 'ma', 'ke']), soundTask('ht-gakkou', 'がっこう', 'gakkō', ['gakō', 'katsukō', 'gakka']),
      kanaTask('ht-wa', 'wa', 'わ', ['ね', 'れ', 'ろ']), kanaTask('ht-sho', 'sho', 'しょ', ['しよ', 'しゅ', 'ちょ']),
      writeTask('ht-cat', undefined, l('кошка', 'мысық', 'cat'), ['ねこ'], 'neko'),
      writeTask('ht-water', undefined, l('вода', 'су', 'water'), ['みず'], 'mizu'),
      writeTask('ht-teacher', undefined, l('учитель', 'мұғалім', 'teacher'), ['せんせい'], 'sensei'),
    ]),
];

const K = 'katakana';
const katakana = [
  lesson('ja-katakana-1', 15, l('Катакана: ア, カ, サ', 'Катакана: ア, カ, サ', 'Katakana: ア, カ, サ'), [
    goal(l('Катакана передаёт те же слоги, что и хирагана, но знаки угловатые. Ею пишут заимствованные слова, имена иностранцев и страны. Знаки катаканы — это части китайских иероглифов: カ — левая часть 加, поэтому か и カ похожи.',
      'Катакана хирагана сияқты сол буындарды береді, бірақ таңбалары бұрышты. Онымен кірме сөздер, шетелдіктердің есімдері мен елдер жазылады. Катакана таңбалары — қытай иероглифтерінің бөліктері: カ — 加 иероглифінің сол жағы, сондықтан か мен カ ұқсас.',
      'Katakana writes the same syllables as hiragana with angular characters. It is used for loanwords, foreign names and countries. Katakana are pieces of Chinese characters: カ is the left part of 加, which is why か and カ look alike.'),
      'アイウエオ', 'a i u e o', l('Пять гласных', 'Бес дауысты дыбыс', 'The five vowels')),
    set('ア a 阿/イ i 伊/ウ u 宇/エ e 江/オ o 於/カ ka 加/キ ki 幾/ク ku 久/ケ ke 介/コ ko 己/サ sa 散/シ shi 之/ス su 須/セ se 世/ソ so 曽'),
    reading(l('Долгота: знак ー', 'Созылыңқылық: ー белгісі', 'Long vowels: ー'),
      l('В катакане долгий гласный обозначают чертой ー: ケーキ kēki. Слова обычно пришли из английского, попробуйте узнать их на слух.', 'Катаканада созылыңқы дауысты ー сызығымен белгіленеді: ケーキ kēki. Сөздер көбіне ағылшын тілінен келген, оларды естіп тануға тырысыңыз.', 'In katakana a long vowel is written with ー: ケーキ kēki. Most of these words come from English, so try to recognise them by ear.'),
      'ケーキ', 'kēki', l('торт', 'торт', 'cake')),
    wordsBlock(w('ケーキ', 'kēki', 'торт, пирожное', 'торт', 'cake'), w('アイス', 'aisu', 'мороженое', 'балмұздақ', 'ice cream'), w('スキー', 'sukī', 'лыжи', 'шаңғы', 'skiing'), w('キス', 'kisu', 'поцелуй', 'сүйісу', 'kiss'), w('コース', 'kōsu', 'курс', 'курс', 'course')),
  ], [
    soundsMatch('k1-match', [['ア', 'a'], ['ク', 'ku'], ['ケ', 'ke'], ['サ', 'sa']]),
    soundTask('k1-shi', 'シ', 'shi', ['so', 'tsu', 'su']), soundTask('k1-o', 'オ', 'o', ['e', 'ko', 'u']),
    kanaTask('k1-u', 'u', 'ウ', ['ク', 'ワ', 'コ']),
    writeTask('k1-cake', undefined, l('торт', 'торт', 'cake'), ['ケーキ'], 'kēki', K),
    writeTask('k1-ice', undefined, l('мороженое', 'балмұздақ', 'ice cream'), ['アイス'], 'aisu', K),
  ]),
  lesson('ja-katakana-2', 15, l('Катакана: タ, ナ, ハ', 'Катакана: タ, ナ, ハ', 'Katakana: タ, ナ, ハ'), [
    set('タ ta 多/チ chi 千/ツ tsu 川/テ te 天/ト to 止/ナ na 奈/ニ ni 仁/ヌ nu 奴/ネ ne 祢/ノ no 乃/ハ ha 八/ヒ hi 比/フ fu 不/ヘ he 部/ホ ho 保'),
    reading(l('Не путайте シ и ツ', 'シ мен ツ таңбаларын шатастырмаңыз', 'Do not mix up シ and ツ'),
      l('シ shi: короткие черты лежат одна под другой, длинную ведут снизу вверх. ツ tsu: короткие черты стоят рядом, длинную ведут сверху вниз. Подсказка — хирагана: し заканчивается вверх, つ — вниз. ハ — это само число 八, ニ похожа на 二.',
        'シ shi: қысқа сызықтар бірінің астында бірі орналасады, ұзын сызық төменнен жоғары жүргізіледі. ツ tsu: қысқа сызықтар қатар тұрады, ұзын сызық жоғарыдан төмен жүргізіледі. Хирагана көмектеседі: し жоғары, つ төмен аяқталады. ハ — 八 санының өзі, ニ — 二 таңбасына ұқсайды.',
        'シ shi: the short strokes are stacked and the long one goes up. ツ tsu: the short strokes stand side by side and the long one goes down. Hiragana helps: し ends upwards, つ downwards. ハ comes from the number 八, and ニ looks like 二.'),
      'シ ツ', 'shi tsu', l('Два похожих знака', 'Екі ұқсас таңба', 'Two similar characters')),
    wordsBlock(w('テスト', 'tesuto', 'тест', 'тест', 'test'), w('ノート', 'nōto', 'тетрадь', 'дәптер', 'notebook'), w('スカート', 'sukāto', 'юбка', 'юбка', 'skirt'), w('コーヒー', 'kōhī', 'кофе', 'кофе', 'coffee'), w('ネクタイ', 'nekutai', 'галстук', 'галстук', 'necktie'), w('タクシー', 'takushī', 'такси', 'такси', 'taxi')),
  ], [
    soundsMatch('k2-match', [['シ', 'shi'], ['ツ', 'tsu'], ['ナ', 'na'], ['チ', 'chi']]),
    soundTask('k2-nu', 'ヌ', 'nu', ['su', 'fu', 'ta']), soundTask('k2-ho', 'ホ', 'ho', ['o', 'ha', 'ne']),
    kanaTask('k2-te', 'te', 'テ', ['チ', 'ナ', 'ト']),
    writeTask('k2-coffee', undefined, l('кофе', 'кофе', 'coffee'), ['コーヒー'], 'kōhī', K),
    writeTask('k2-test', undefined, l('тест', 'тест', 'test'), ['テスト'], 'tesuto', K),
  ]),
  lesson('ja-katakana-3', 20, l('Катакана: от マ до ン', 'Катакана: マ-дан ン-ға дейін', 'Katakana: from マ to ン'), [
    set('マ ma 末/ミ mi 三/ム mu 牟/メ me 女/モ mo 毛/ヤ ya 也/ユ yu 由/ヨ yo 与/ラ ra 良/リ ri 利/ル ru 流/レ re 礼/ロ ro 呂/ワ wa 和/ヲ o 乎/ン n 尔'),
    reading(l('ソ и ン', 'ソ және ン', 'ソ and ン'),
      l('ン n ведут снизу вверх, как シ, а ソ so — сверху вниз, как ツ. ミ — это 三 «три» под наклоном. Буквы L в японском нет, поэтому и r, и l передаёт ряд ラ: ホテル hoteru — hotel.',
        'ン n シ сияқты төменнен жоғары, ал ソ so ツ сияқты жоғарыдан төмен жазылады. ミ — қисайған 三 «үш». Жапон тілінде L дыбысы жоқ, сондықтан r мен l ラ қатарымен беріледі: ホテル hoteru — hotel.',
        'ン n is drawn upwards like シ, and ソ so downwards like ツ. ミ is a slanted 三 “three”. Japanese has no L, so both r and l use the ラ row: ホテル hoteru is “hotel”.'),
      'ソ ン', 'so n', l('Два похожих знака', 'Екі ұқсас таңба', 'Two similar characters')),
    wordsBlock(w('ホテル', 'hoteru', 'отель', 'қонақүй', 'hotel'), w('カメラ', 'kamera', 'фотоаппарат', 'фотоаппарат', 'camera'), w('トイレ', 'toire', 'туалет', 'дәретхана', 'toilet'), w('レストラン', 'resutoran', 'ресторан', 'мейрамхана', 'restaurant'), w('ワイン', 'wain', 'вино', 'шарап', 'wine'), w('ミルク', 'miruku', 'молоко', 'сүт', 'milk'), w('ロシア', 'roshia', 'Россия', 'Ресей', 'Russia')),
  ], [
    soundsMatch('k3-match', [['ソ', 'so'], ['ン', 'n'], ['ル', 'ru'], ['レ', 're']]),
    soundTask('k3-yu', 'ユ', 'yu', ['ko', 'yo', 'ro']), soundTask('k3-me', 'メ', 'me', ['nu', 'no', 'mu']),
    kanaTask('k3-ma', 'ma', 'マ', ['ア', 'ム', 'ヤ']),
    writeTask('k3-hotel', undefined, l('отель', 'қонақүй', 'hotel'), ['ホテル'], 'hoteru', K),
    writeTask('k3-camera', undefined, l('фотоаппарат', 'фотоаппарат', 'camera'), ['カメラ'], 'kamera', K),
  ]),
  lesson('ja-katakana-4', 15, l('Заимствованные слова и имена', 'Кірме сөздер мен есімдер', 'Loanwords and names'), [
    reading(l('Те же правила, что в хирагане', 'Хираганадағы сияқты ережелер', 'The same rules as in hiragana'),
      l('゛, ゜, маленькие ッ и ャ ュ ョ работают так же: カ ka → ガ ga, ハ ha → パ pa, ベッド beddo. Для чужих звуков есть сочетания с маленькими гласными: ファ fa, ティ ti, ディ di, チェ che, ヴィ vi. Слоги закрывают гласной: test → テスト tesuto.',
        '゛, ゜, кіші ッ және ャ ュ ョ дәл солай жұмыс істейді: カ ka → ガ ga, ハ ha → パ pa, ベッド beddo. Бөтен дыбыстар үшін кіші дауыстылары бар тіркестер қолданылады: ファ fa, ティ ti, ディ di, チェ che, ヴィ vi. Буындар дауыстымен жабылады: test → テスト tesuto.',
        '゛, ゜, small ッ and ャ ュ ョ work the same way: カ ka → ガ ga, ハ ha → パ pa, ベッド beddo. Foreign sounds use small vowels: ファ fa, ティ ti, ディ di, チェ che, ヴィ vi. Syllables are closed with a vowel: test → テスト tesuto.'),
      'ファ ティ ディ チェ', 'fa ti di che', l('Сочетания для чужих звуков', 'Бөтен дыбыстарға арналған тіркестер', 'Combinations for foreign sounds')),
    wordsBlock(w('カザフスタン', 'kazafusutan', 'Казахстан', 'Қазақстан', 'Kazakhstan'), w('アメリカ', 'amerika', 'Америка, США', 'Америка, АҚШ', 'America, the USA'), w('パン', 'pan', 'хлеб', 'нан', 'bread'), w('テレビ', 'terebi', 'телевизор', 'теледидар', 'TV'), w('バス', 'basu', 'автобус', 'автобус', 'bus'), w('パソコン', 'pasokon', 'компьютер', 'компьютер', 'computer'), w('ベッド', 'beddo', 'кровать', 'кереует', 'bed'), w('シャワー', 'shawā', 'душ', 'душ', 'shower')),
    reading(l('Напишите своё имя', 'Өз есіміңізді жазыңыз', 'Write your name'),
      l('Имена записывают по звучанию: Анна — アンナ, Айгуль — アイグリ, Марат — マラト. Разбейте своё имя на слоги и найдите знаки.', 'Есімдер естілуі бойынша жазылады: Анна — アンナ, Айгүл — アイグリ, Марат — マラト. Есіміңізді буындарға бөліп, таңбаларын табыңыз.', 'Names are written by sound: Anna is アンナ, Aigul is アイグリ, Marat is マラト. Split your name into syllables and find the characters.'),
      'アンナ', 'anna', l('Анна', 'Анна', 'Anna')),
  ], [
    soundsMatch('k4-match', [['ガ', 'ga'], ['パ', 'pa'], ['ジ', 'ji'], ['ド', 'do']]),
    soundTask('k4-tv', 'テレビ', 'terebi', ['teribe', 'chirebi', 'serebi']), soundTask('k4-bed', 'ベッド', 'beddo', ['betsudo', 'heddo', 'bedo']),
    kanaTask('k4-fa', 'fa', 'ファ', ['ハ', 'フア', 'ワ']),
    writeTask('k4-bread', undefined, l('хлеб', 'нан', 'bread'), ['パン'], 'pan', K),
    writeTask('k4-kazakhstan', undefined, l('Казахстан', 'Қазақстан', 'Kazakhstan'), ['カザフスタン'], 'kazafusutan', K),
  ]),
  test('ja-katakana-test', l('Тест: катакана', 'Тест: катакана', 'Test: katakana'),
    reading(l('Вся катакана', 'Барлық катакана', 'All katakana'),
      l('Прочитайте таблицу вслух по рядам, затем пройдите тест.', 'Кестені қатарымен дауыстап оқып, содан кейін тест тапсырыңыз.', 'Read the table aloud row by row, then take the test.'),
      'アイウエオ カキクケコ\nサシスセソ タチツテト\nナニヌネノ ハヒフヘホ\nマミムメモ ヤ ユ ヨ\nラリルレロ ワ ヲ ン', 'a i u e o, ka ki ku ke ko\nsa shi su se so, ta chi tsu te to\nna ni nu ne no, ha hi fu he ho\nma mi mu me mo, ya yu yo\nra ri ru re ro, wa o n', l('46 знаков', '46 таңба', '46 characters')), [
      soundsMatch('kt-match1', [['シ', 'shi'], ['ツ', 'tsu'], ['ソ', 'so'], ['ン', 'n']]),
      soundsMatch('kt-match2', [['ク', 'ku'], ['ケ', 'ke'], ['タ', 'ta'], ['ワ', 'wa']]),
      soundTask('kt-ne', 'ネ', 'ne', ['ho', 'so', 'mi']), soundTask('kt-ro', 'ロ', 'ro', ['ko', 'yo', 'ru']), soundTask('kt-taxi', 'タクシー', 'takushī', ['takusō', 'nukutsu', 'takasu']),
      kanaTask('kt-mu', 'mu', 'ム', ['マ', 'ア', 'メ']), kanaTask('kt-chi', 'chi', 'チ', ['テ', 'ナ', 'ケ']),
      writeTask('kt-hotel', undefined, l('отель', 'қонақүй', 'hotel'), ['ホテル'], 'hoteru', K),
      writeTask('kt-coffee', undefined, l('кофе', 'кофе', 'coffee'), ['コーヒー'], 'kōhī', K),
      writeTask('kt-tv', undefined, l('телевизор', 'теледидар', 'TV'), ['テレビ'], 'terebi', K),
    ]),
];

await writeModule('docs/ja-content/hiragana.json', 'ja-hiragana', hiragana);
await writeModule('docs/ja-content/katakana.json', 'ja-katakana', katakana);
