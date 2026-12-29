// Memory hints for Korean words: src/content/memory/ko.json. Words made of Chinese roots are taken apart automatically,
// their characters' meanings come from the Chinese and Japanese hints and from the list below.
// Pictures are the ones already used for the same meaning in Japanese and Chinese.
import { readFileSync } from 'node:fs';
import { l, themes } from './engine.mjs';

const read = path => JSON.parse(readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8'));
const known = { ja: read('src/content/memory/ja.json'), zh: read('src/content/memory/zh.json') };
const images = read('src/content/memory/images.json');

const roots = new Map();
for (const words of Object.values(known)) for (const { parts } of Object.values(words)) for (const { text, meaning } of parts ?? []) if ([...text].length === 1 && !roots.has(text)) roots.set(text, meaning);
// These meanings fit the Korean words better, so they win over the ones above.
for (const line of `一 один/бір/one
子 ребёнок; окончание названий вещей/бала; зат атауының жалғауы/child; ending of names of things
便 сторона; удобство/жақ; қолайлылық/side; convenience
面 мука, лапша/ұн, кеспе/flour, noodles
书 книга, писать/кітап, жазу/book, to write
使 использовать; посланник/пайдалану; елші/to use; envoy
感 чувство/сезім/feeling
谢 благодарить/алғыс айту/to thank
失 терять/жоғалту/to lose
礼 вежливость/әдеп/courtesy
祝 желать счастья/тілек айту/to wish well
贺 поздравлять/құттықтау/to congratulate
父 отец/әке/father
母 мать/ана/mother
结 связывать/байлау/to tie
婚 брак/неке/marriage
韩 Корея/Корея/Korea
国 страна/ел/country
语 язык/тіл/language
故 прежний/бұрынғы/former
乡 родные места/туған жер/home place
釜 котёл/қазан/cauldron
山 гора/тау/mountain
世 мир, поколение/дүние, ұрпақ/world, generation
界 граница/шекара/boundary
职 должность/қызмет/post
业 дело/іс/occupation
护 беречь/қорғау/to protect
士 специалист/маман/specialist
警 предупреждать/ескерту/to warn
察 осматривать/бақылау/to inspect
歌 петь/ән айту/to sing
手 рука, мастер/қол, шебер/hand, expert
记 записывать/жазу/to record
员 сотрудник/қызметкер/staff member
社 компания/компания/company
长 главный/басты/head
妇 замужняя женщина/тұрмыстағы әйел/married woman
容 облик/келбет/appearance
议 обсуждать/талқылау/to discuss
勤 труд/еңбек/labour
件 предмет/зат/item
铅 свинец, графит/қорғасын, графит/lead
笔 кисть, ручка/қалам/pen
辞 слово/сөз/word
典 свод, справочник/жинақ, анықтамалық/reference book
闻 слышать/есту/to hear
杂 разный/әртүрлі/mixed
志 записки/жазба/notes
镜 линза, зеркало/айна, линза/lens, mirror
伞 зонт/қолшатыр/umbrella
数 число/сан/number
张 расправлять/жазу, керу/to stretch
间 промежуток/аралық/interval
每 каждый/әр/every
周 неделя/апта/week
末 конец/соңы/end
放 отпускать/босату/to release
假 отпуск/демалыс/leave
妆 наводить красоту/сәндену/to dress up
居 жить/тұру/to live
门 дверь/есік/door
窗 окно/терезе/window
清 чистый/таза/clean
扫 подметать/сыпыру/to sweep
近 близкий/жақын/near
处 место/орын/place
银 серебро/күміс/silver
药 лекарство/дәрі/medicine
图 рисунок/сурет/drawing
馆 здание для посетителей/қоғамдық ғимарат/public building
场 площадка/алаң/ground
货 товар/тауар/goods
园 сад/бақ/garden
剧 пьеса/пьеса/play
博 обширный/кең/broad
署 управление/басқарма/office
都 столица/астана/capital
运 двигать/қозғалту/to move
动 двигаться/қозғалу/to move
汽 пар/бу/steam
空 небо, пустой/аспан, бос/sky, empty
港 порт/порт/port
通 проходить/өту/to pass through
发 выпускать, отправляться/шығу, аттану/to issue, to set out
到 прибывать/жету/to arrive
着 достигать/жету/to reach
转 вращать/айналдыру/to turn
准 по норме/нормаға сай/standard
备 готовить/дайындау/to prepare
饮 пить/ішу/to drink
鸡 курица/тауық/chicken
卵 яйцо/жұмыртқа/egg
蔬 овощи/көкөніс/vegetables
沙 песок/құм/sand
葡 (первый слог слова «виноград»)/(«жүзім» сөзінің бірінші буыны)/(first syllable of “grape”)
萄 (второй слог слова «виноград»)/(«жүзім» сөзінің екінші буыны)/(second syllable of “grape”)
计 считать/есептеу/to count
算 вычислять/есептеп шығару/to calculate
必 непременно/міндетті/surely
要 нужно/керек/to need
质 суть/мән/substance
问 спрашивать/сұрау/to ask
解 разбирать/шешу/to untie
试 пробовать/байқау/to try
验 проверять/тексеру/to test
科 предмет, раздел/пән, бөлім/subject, branch
单 отдельный/жеке/single
法 закон, способ/заң, тәсіл/law, method
用 использовать/пайдалану/to use
约 договор/келісім/agreement
活 живой/тірі/alive
普 всеобщий/жалпы/general
趣 интерес/қызығушылық/interest
乐 музыка, радость/музыка, қуаныш/music, joy
登 подниматься/көтерілу/to climb
招 звать/шақыру/to beckon
待 принимать гостя, ждать/қонақ күту/to receive, to wait
季 сезон/маусым/season
节 отрезок/бөлік/section
丹 красный/қызыл/red
枫 клён/үйеңкі/maple
健 крепкий/мықты/strong
康 здоровый/сау/healthy
疲 усталый/шаршаған/tired
困 трудный/қиын/hard
幸 удача/сәттілік/luck
福 счастье/бақыт/happiness
亲 близкий/жақын/close
切 сердечный/шын жүректен/earnest
第 (знак порядкового числа)/(реттік сан белгісі)/(marks ordinal numbers)
然 так/солай/so
若 как будто/сияқты/as if
干 сколько-то/біраз/some`.split('\n')) { const [root, ...meaning] = [line[0], ...line.slice(2).split('/')]; roots.set(root, l(...meaning)); }

// Words made of Korean parts and loanwords that are easy to hear in English.
const own = Object.fromEntries(`한국 사람|한국 Корея/Корея/Korea|사람 человек/адам/person
한국말|한국 Корея/Корея/Korea|말 речь/сөз/speech
남자 친구|남자 мужчина/ер адам/man|친구 друг/дос/friend
여자 친구|여자 женщина/әйел/woman|친구 друг/дос/friend
이것|이 этот/бұл/this|것 вещь/зат/thing
그것|그 тот у вас/сол/that|것 вещь/зат/thing
저것|저 вон тот/анау/that over there|것 вещь/зат/thing
볼펜|볼 шарик (ball)/шар (ball)/ball|펜 ручка (pen)/қалам (pen)/pen
지우개|지우 стирать/өшіру/to erase|개 вещь для…/…арналған зат/tool for…
이번 주|이번 этот раз/осы жолы/this time|주 неделя/апта/week
지난주|지난 прошедший/өткен/past|주 неделя/апта/week
다음 주|다음 следующий/келесі/next|주 неделя/апта/week
이번 달|이번 этот раз/осы жолы/this time|달 месяц, луна/ай/month, moon
지난달|지난 прошедший/өткен/past|달 месяц, луна/ай/month, moon
오른쪽|오른 правый/оң/right|쪽 сторона/жақ/side
왼쪽|왼 левый/сол/left|쪽 сторона/жақ/side
건너편|건너 переходить/өту/to cross|편 сторона/жақ/side
빵집|빵 хлеб/нан/bread|집 дом/үй/house
노래방|노래 песня/ән/song|방 комната/бөлме/room
갈아타다|갈 менять/ауыстыру/to change|타다 ехать/міну/to ride
나가다|나 наружу/сыртқа/out|가다 идти/бару/to go
나오다|나 наружу/сыртқа/out|오다 приходить/келу/to come
들어가다|들어 внутрь/ішке/in|가다 идти/бару/to go
들어오다|들어 внутрь/ішке/in|오다 приходить/келу/to come
올라가다|올라 вверх/жоғары/up|가다 идти/бару/to go
내려가다|내려 вниз/төмен/down|가다 идти/бару/to go
돌아가다|돌아 повернув/бұрылып/turning|가다 идти/бару/to go
소고기|소 корова/сиыр/cow|고기 мясо/ет/meat
돼지고기|돼지 свинья/шошқа/pig|고기 мясо/ет/meat
닭고기|닭 курица/тауық/chicken|고기 мясо/ет/meat
물고기|물 вода/су/water|고기 мясо/ет/meat
김밥|김 сушёные водоросли/кептірілген балдыр/dried seaweed|밥 рис/күріш/rice
비빔밥|비빔 перемешивание/араластыру/mixing|밥 рис/күріш/rice
불고기|불 огонь/от/fire|고기 мясо/ет/meat
떡볶이|떡 рисовый тток/күріш ттогы/rice cake|볶이 жареное/қуырылған/stir-fried
맛있다|맛 вкус/дәм/taste|있다 есть/бар/there is
맛없다|맛 вкус/дәм/taste|없다 нет/жоқ/there is not
배고프다|배 живот/іш/stomach|고프다 быть голодным/аш болу/to be hungry
배부르다|배 живот/іш/stomach|부르다 быть полным/толу/to be full
목마르다|목 горло/тамақ, көмей/throat|마르다 сохнуть/кебу/to be dry
재미있다|재미 интерес/қызық/fun|있다 есть/бар/there is
재미없다|재미 интерес/қызық/fun|없다 нет/жоқ/there is not
멋있다|멋 стиль/сән/style|있다 есть/бар/there is
가져오다|가져 взяв/алып/taking|오다 приходить/келу/to come
도와주다|도와 помогая/көмектесіп/helping|주다 давать/беру/to give
보여 주다|보여 показать/көрсету/to show|주다 давать/беру/to give
비가 오다|비 дождь/жаңбыр/rain|오다 приходить/келу/to come
눈이 오다|눈 снег/қар/snow|오다 приходить/келу/to come
바람이 불다|바람 ветер/жел/wind|불다 дуть/соғу/to blow
열이 나다|열 жар/қызу/fever|나다 появляться/пайда болу/to come out
감기에 걸리다|감기 простуда/суық тию/a cold|걸리다 подхватить, зацепиться/ілігу/to catch
화가 나다|화 злость/ашу/anger|나다 появляться/пайда болу/to come out
길이 막히다|길 дорога/жол/road|막히다 забиться/бітелу/to be blocked
팔다리|팔 рука/қол/arm|다리 нога/аяқ/leg
노래하다|노래 песня/ән/song|하다 делать/істеу/to do
춤추다|춤 танец/би/dance|추다 танцевать/билеу/to dance
할아버지|할 великий, старший/үлкен/grand|아버지 отец/әке/father
할머니|할 великий, старший/үлкен/grand|머니 (от 어머니) мать/(어머니 сөзінен) ана/(from 어머니) mother
하얀색|하얀 белый/ақ/white|색 цвет/түс/colour
까만색|까만 чёрный/қара/black|색 цвет/түс/colour
빨간색|빨간 красный/қызыл/red|색 цвет/түс/colour
파란색|파란 синий/көк/blue|색 цвет/түс/colour
노란색|노란 жёлтый/сары/yellow|색 цвет/түс/colour
숟가락|숟 ложка (от 술)/қасық/spoon|가락 палочка/таяқша/stick
젓가락|젓 палочки (箸)/таяқшалар (箸)/chopsticks (箸)|가락 палочка/таяқша/stick
동물원|동물 животное/жануар/animal|원 сад/бақ/garden
떡|떡 похоже на звук теста под молотом/балғамен ұрған қамыр дыбысы/like the thud of pounded dough`.split('\n').slice(0, -1).map(line => { const [text, ...parts] = line.split('|');
  return [text, parts.map(part => { const [, form, meaning] = part.match(/^(\S+) (.+)$/); return { text: form, meaning: l(...meaning.split('/')) }; })]; }));

const hints = Object.fromEntries(`안녕하세요|안녕 — «спокойствие, мир»: буквально «вы в покое?»|안녕 — «тыныштық, амандық»: сөзбе-сөз «амансыз ба?»|안녕 is “peace”: literally “are you at peace?”
안녕히 가세요|가세요 — «идите»: так говорит тот, кто остаётся.|가세요 — «барыңыз»: мұны қалып бара жатқан адам айтады.|가세요 is “go”: said by the one who stays.
안녕히 계세요|계세요 — «оставайтесь»: так говорит тот, кто уходит.|계세요 — «қалыңыз»: мұны кетіп бара жатқан адам айтады.|계세요 is “stay”: said by the one who leaves.
여보세요|보세요 — «посмотрите»: «посмотрите сюда!» Так отвечают по телефону.|보세요 — «қараңыз»: «бері қараңызшы!» Телефонда осылай жауап береді.|보세요 is “look”: “look here!” It is how you answer the phone.
한글|한 — «великий» или «корейский», 글 — «письмо».|한 — «ұлы» немесе «корей», 글 — «жазу».|한 is “great” or “Korean”, 글 is “writing”.
아르바이트|Из немецкого Arbeit, «работа», через японский. Коротко: 알바.|Неміс тіліндегі Arbeit, «жұмыс» сөзінен, жапон тілі арқылы. Қысқасы: 알바.|From German Arbeit, “work”, through Japanese. Short form: 알바.
휴대폰|휴대 — «носить с собой», 폰 — английское phone.|휴대 — «өзімен алып жүру», 폰 — ағылшынның phone сөзі.|휴대 is “carry with you”, 폰 is English “phone”.
에어컨|Начало английских слов air conditioner: air con.|Ағылшынның air conditioner сөздерінің басы: air con.|The beginning of “air conditioner”: air con.
아파트|Начало английского apartment. Но это дом с квартирами или квартира в нём.|Ағылшынның apartment сөзінің басы.|The beginning of “apartment”.
원피스|Английское one piece: одежда «из одного куска».|Ағылшынның one piece сөзі: «бір бөліктен» тұратын киім.|From “one piece”: clothes in a single piece.
콘서트|Английское concert: в корейском нет звука «ц», пишут 서.|Ағылшынның concert сөзі.|English “concert” in Korean letters.
커피|Английское coffee: звука f нет, поэтому 피.|Ағылшынның coffee сөзі: f дыбысы жоқ, сондықтан 피.|English “coffee”: Korean has no f, so it is 피.
프랑스|France: f превращается в ㅍ.|France: f дыбысы ㅍ болады.|“France”: f becomes ㅍ.
파티|Английское party.|Ағылшынның party сөзі.|English “party”.
택시|Английское taxi: x пишут как ㄱ и ㅅ.|Ағылшынның taxi сөзі: x дыбысы ㄱ мен ㅅ болып жазылады.|English “taxi”: x is written ㄱ and ㅅ.
아이스크림|Английское ice cream по слогам: а-и-сы-кхы-рим.|Ағылшынның ice cream сөзі буындап жазылған.|English “ice cream”, syllable by syllable.
감기|Похоже на 감다, «закрыть глаза»: с простудой хочется лежать с закрытыми глазами.|감다, «көзді жұму» сөзіне ұқсайды: суық тигенде көзді жұмып жатқың келеді.|Sounds like 감다, “to close one’s eyes”: with a cold you want to lie with eyes shut.
눈|Одно слово — два значения: «глаз» и «снег». Снежинка падает прямо в глаз.|Бір сөз — екі мағына: «көз» және «қар». Қар ұшқыны көзге түседі.|One word, two meanings: “eye” and “snow”. A snowflake lands in your eye.
배|Три значения: «живот», «груша» и «лодка». Живот круглый, как груша, и качается в лодке.|Үш мағына: «іш», «алмұрт» және «қайық». Іш алмұрттай домалақ, қайықта тербеледі.|Three meanings: “stomach”, “pear” and “boat”. A belly round as a pear rocks in a boat.
말|Два значения: «речь» и «лошадь». Говорящая лошадь!|Екі мағына: «сөз» және «жылқы». Сөйлейтін жылқы!|Two meanings: “speech” and “horse”. A talking horse!
다리|Два значения: «нога» и «мост». Мост стоит на ногах.|Екі мағына: «аяқ» және «көпір». Көпір аяғымен тұр.|Two meanings: “leg” and “bridge”. A bridge stands on legs.`.split('\n').map(line => { const [text, ...hint] = line.split('|'); return [text, l(...hint)]; }));

// Pictures by meaning: an English translation used in the Japanese and Chinese lessons, then the picture's own name.
const byMeaning = new Map();
const simple = text => text.toLowerCase().replace(/\(.*?\)/g, '').split(/[;,]/)[0].replace(/^(to|a|an|the) /, '').trim();
const collect = (path, language) => { for (const { draft } of read(path).lessons) for (const { kind, content } of draft.blocks) if (kind === 'vocabulary') for (const word of content.words) {
  const image = known[language][word.hanzi]?.image; if (image && !byMeaning.has(simple(word.translation.en))) byMeaning.set(simple(word.translation.en), image); } };
for (const name of ['n5-module1', 'n5-module2', 'n5-module3', 'n5-words']) collect(`docs/ja-content/${name}.json`, 'ja');
for (const name of ['module2', 'module3']) collect(`docs/hsk1-content/${name}.json`, 'zh');

// Pictures chosen by hand; an empty name means that the automatic picture does not fit.
const chosen = Object.fromEntries(`여보세요 phone,휴대폰 phone,것 ,물건 box,창문 ,열쇠 ,있다 ,자전거 ,걸리다 hourglass,찍다 ,소금 ,울다 ,치다 ,잘 ,휴가 suitcase,치마 clothes,강아지 dog,노래방 microphone,라면 noodles,냉면 noodles,춤 dancer,춤추다 dancer,아프다 sick,피곤하다 tired,덥다 hot,춥다 ice,구름 overcast,흐리다 overcast,맑다 sun,운동 runner,운동하다 runner,새벽 sunrise,오른쪽 right,왼쪽 left,들어가다 door,산책하다 walk,맛있다 tasty,건강하다 strong,기쁘다 happy,행복하다 happy,즐겁다 happy,커피숍 coffee,약국 medicine,약속 handshake,요리하다 pot,이야기하다 speak,닭고기 meat,여행하다 suitcase,비가 오다 rain,눈이 오다 snow,바람이 불다 wind,돌아가다 return`.split(',').map(item => { const at = item.lastIndexOf(' '); return [item.slice(0, at), item.slice(at + 1)]; }));

export const memory = {};
for (const { words } of themes) for (const { hanzi, translation, cognate } of words) {
  const chars = [...cognate?.hanzi ?? ''], parts = own[hanzi] ?? (chars.length > 1 && chars.every(char => roots.has(char)) && hanzi.replace(/ /g, '').length >= chars.length
    ? chars.map((char, i) => ({ text: `${hanzi[i]} ${char}`, meaning: roots.get(char) })) : undefined);
  const meaning = simple(translation.en), image = chosen[hanzi] ?? byMeaning.get(meaning) ?? (images[meaning] ? meaning : undefined), hint = hints[hanzi];
  if (image || parts || hint) memory[hanzi] = { ...(image ? { image } : {}), ...(parts ? { parts } : {}), ...(hint ? { hint } : {}) };
}
const listed = new Set(themes.flatMap(theme => theme.words.map(word => word.hanzi)));
for (const text of [...Object.keys(own), ...Object.keys(hints), ...Object.keys(chosen)]) if (!listed.has(text)) throw new Error(`Hint for a word that is not in the list: ${text}`);
