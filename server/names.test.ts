import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isOffensiveName } from './names.js';

test('obscene names are found behind masks, transliteration and joined spelling', () => {
  for (const name of [
    'Дони Еблони', 'ДониЕблони', 'дониеблони', 'Doni Ebloni', 'Дони Е6лони', 'Дони Ёблони', 'дони еб-лони', 'Дони Е.б.л.о.н.и', 'Дони Ебblони',
    'хуй', 'ХУЙ', 'хУй', 'х у й', 'х.у.й', 'xyй', 'х*й', 'хуууй', 'х\u200bуй', 'нахуй', 'охуенный', 'хуйло', 'хуесос', 'huylo', 'nahuy', 'xyu',
    'пизда', 'п1зда', 'пиzдец', 'п*зда', 'pizdec', '3.14здец', 'Распиздяй', 'блядь', 'бл*дь', '6лядь', 'blyat', 'блять', 'сука', 'cyka', 'suka', 'СуКа',
    'долбоёб', 'далбаеб', 'dolboeb', 'ебанат', 'уёбок', 'заебал', 'ёбаный', 'мудак', 'mudak', 'пидор', 'пидр', 'pidoras', 'гандон', 'шлюха', 'говно', 'жопа', 'залупа',
    'қотақ', 'котак', 'қотақбас', 'жәлеп', 'сіктір', 'siktir', 'көтбас', 'қаншық', 'көт',
    'fuck', 'F.U.C.K', 'f u c k', 'fuuuck', 'f*ck', 'fck you', 'bitch', 'B1tch', '$hit', 'asshole', 'a$$hole', 'nigger', 'pussy', 'MotherFucker', 'Шлюха777',
  ]) assert.equal(isOffensiveName(name), true, name);
});

test('ordinary names of many languages are accepted', () => {
  for (const name of [
    'Sultan', 'Султан Куаныш', 'Глеб', 'Глеб Лапин', 'Глеб Анатольевич', 'Глеб-Лапин', 'Е Блинова', 'Е. Баранов', 'Себастьян', 'Sebastian', 'Себа', 'Ебру', 'Ebru', 'Ебубекир', 'Ebubekir', 'Ebony', 'Ebner', 'Ebanks', 'Ebisu', 'Ebihara', 'Эбису',
    'Huy', 'Nguyen Huy', 'Huynh', 'Hui', 'Li Hui', 'Хуан', 'Хуа', 'Ху Ян', 'Ху Я', 'Хуэй', 'Чихуахуа', 'Zhihui', 'Xu Yi', 'Xiaohui',
    'Fukuda', 'Fukushima', 'Yoshitaka', 'Shitara', 'Akshita', 'Ishita', 'Suki', 'Manda', 'Amanda', 'Аманда', 'Мандарин', 'Dick', 'Dickson', 'Kotak', 'Cockburn', 'Hancock', 'Scunthorpe', 'Slutsky', 'Pornchai', 'Porntip', 'Cumberbatch', 'Bass', 'Cassandra',
    'Сукачёв', 'Сукарно', 'Мударис', 'Мудассир', 'Mudassar', 'Педро', 'Pedro', 'Сидор', 'Исидора', 'Херсон', 'Герман', 'Хердер', 'Трахтенберг', 'Блянка', 'Бланка', 'Хлебников', 'Хлеб', 'Стебли', 'Требл', 'Поезд', 'Небо', 'Ребус', 'Лебедев', 'Лебединский',
    'Амина', 'Амандық', 'Аманжол', 'Шешен', 'Кот', 'Котик', 'Котофей', 'Көктем', 'Бота', 'Ботагөз', 'Бөкен', 'Жалел', 'Жәлел', 'Сағи', 'Сымбат', 'Айгерім', 'Әбубәкір', 'Ұлжан', 'Нұрсұлтан', 'Қуаныш', 'Қайрат', 'Мөлдір', 'Гүлназ', 'Дархан', 'Ерасыл',
    'Нигерия', 'Nigeria', 'Nigel', 'Фарух', 'Фукуда', 'Гаванна', 'Говард', 'Срацимир', 'Панда-02', 'Лиса', '学生', 'さくら', '李慧', 'Player 1', 'Tom_2008', 'O\'Connor', 'José', 'Мария-Антуанетта', 'Саша 2009', 'Zoë',
  ]) assert.equal(isOffensiveName(name), false, name);
});
