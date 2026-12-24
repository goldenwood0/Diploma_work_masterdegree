// Builds src/api/jaReadings.json: kanji spelling -> kana, taken from the Japanese lessons.
// The speech recognizer writes ねこ as 猫, so the pronunciation check needs readings.
// Run after changing docs/ja-content: node scripts/build-ja-readings.mjs
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const kanji = /\p{Script=Han}/u;
// Usual kanji of words that the kana lessons write in kana.
const extra = {
  家: 'いえ', 顔: 'かお', 秋: 'あき', 池: 'いけ', 寿司: 'すし', 椅子: 'いす', 靴: 'くつ', 地下鉄: 'ちかてつ', 外: 'そと',
  明日: 'あした', 夏: 'なつ', 花: 'はな', 鼻: 'はな', 船: 'ふね', 舟: 'ふね', 星: 'ほし', 山: 'やま', 雪: 'ゆき', 桜: 'さくら',
  夜: 'よる', 鍵: 'かぎ', 家族: 'かぞく', 鉛筆: 'えんぴつ', 切手: 'きって', 切って: 'きって', 病院: 'びょういん', 美容院: 'びよういん',
  叔母さん: 'おばさん', 伯母さん: 'おばさん', お婆さん: 'おばあさん', お祖母さん: 'おばあさん',
  叔父さん: 'おじさん', 伯父さん: 'おじさん', お爺さん: 'おじいさん', お祖父さん: 'おじいさん', 煙草: 'たばこ', 賑やか: 'にぎやか',
  今日は: 'こんにちは', 今晩は: 'こんばんは', お早うございます: 'おはようございます', お休みなさい: 'おやすみなさい',
  有難うございます: 'ありがとうございます', 有り難うございます: 'ありがとうございます', 初めまして: 'はじめまして', 始めまして: 'はじめまして',
  幾ら: 'いくら', 何処: 'どこ', 綺麗: 'きれい', 奇麗: 'きれい', 時々: 'ときどき',
};
const readings = {};
for (const file of readdirSync('docs/ja-content').filter((name) => name.endsWith('.json'))) {
  for (const { draft } of JSON.parse(readFileSync(`docs/ja-content/${file}`, 'utf8')).lessons ?? [])
    for (const block of draft.blocks)
      for (const { hanzi, pinyin } of block.kind === 'vocabulary' ? block.content.words : [])
        if (kanji.test(hanzi) && /^[\p{Script=Hiragana}\p{Script=Katakana}ー]+$/u.test(pinyin)) readings[hanzi] ??= pinyin;
}
const all = { ...extra, ...readings };
const sorted = Object.fromEntries(Object.keys(all).sort().map((word) => [word, all[word]]));
writeFileSync('src/api/jaReadings.json', `${JSON.stringify(sorted, null, 1)}\n`);
console.log(`${Object.keys(sorted).length} readings`);
