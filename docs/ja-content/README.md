# Японский курс: кана и первый модуль JLPT N5

| Файл | Уровень | Что внутри |
| --- | --- | --- |
| `hiragana.json` | Кана | 6 уроков и тест: все знаки, звонкие слоги, сочетания, удвоение и долгота |
| `katakana.json` | Кана | 4 урока и тест: все знаки, заимствованные слова и имена |
| `n5-module1.json` | JLPT N5 | 8 уроков и тест: приветствия, знакомство, вещи, числа, время, еда, поездки, вкусы |

Три раздела открываются независимо: тот, кто уже знает кану, может начать с N5.

**Черновик.** Уроки написаны с помощью ИИ и требуют проверки преподавателем японского;
казахский текст не вычитан носителем. Студийной озвучки нет.

## Правила

- Слова с кандзи получают чтение каной, слова, записанные каной, — ромадзи.
- `cognate` у слова — то же слово в китайском. `meaning` заполняется только для «ложных друзей»
  (先生: по-японски «учитель», по-китайски «господин») и показывается предупреждением.
- У каждого знака каны указан иероглиф, от которого он произошёл.
- Порядок черт — японский (`public/strokes/ja`, AnimCJK), отдельно от китайского.

## Изменить и загрузить

Файлы создаются скриптами, правьте скрипты, а не JSON:

```powershell
pnpm server:build
node scripts/ja-kana.mjs
node scripts/ja-n5-module1.mjs
pnpm test:japanese
```

`pnpm test:japanese` проверяет чтения, наличие порядка черт и то, что каждый письменный ответ
можно набрать латиницей. Для новых кандзи запустите `scripts/import-ja-strokes.mjs`.

Загрузка в работающий сайт (один раз, API запущен, `pnpm db:seed` выполнен):

```powershell
$env:ZHPATH_ADMIN_EMAIL='…'; $env:ZHPATH_ADMIN_PASSWORD='…'
node --env-file=.env scripts/load-hsk1-module.mjs docs/ja-content/hiragana.json --publish
node --env-file=.env scripts/load-hsk1-module.mjs docs/ja-content/katakana.json --publish
node --env-file=.env scripts/load-hsk1-module.mjs docs/ja-content/n5-module1.json --publish
```
