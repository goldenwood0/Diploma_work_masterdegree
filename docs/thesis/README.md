# Магистерская диссертация: исходники

Текст диссертации собирается в Word по требованиям КарУ им. Е.А. Букетова
(Times New Roman 14, интервал 1, поля 30/10/20/25 мм, отступ 1,25 см, нумерация
внизу по центру, первый лист введения без номера, источники в порядке ссылок).

| Файл | Что внутри |
| --- | --- |
| `meta.json` | Обложка, титульный лист, задание: ФИО, тема, руководитель, график |
| `00-terms.md` | Нормативные ссылки, определения, сокращения |
| `01-intro.md` | Введение |
| `10-ch1.md`, `20-ch2.md`, `30-ch3.md` | Разделы 1–3 |
| `90-conclusion.md` | Заключение |
| `95-appendix.md` | Приложения (генерируется `scripts/build-thesis-appendix.py` из кода) |
| `references.txt` | Источники по ГОСТ 7.1-2003; номера проставляются по первой ссылке |
| `diagrams/*.html` | Схемы (архитектура, модель данных, помощник) |

Сборка (нужны python-docx, LibreOffice, Playwright):

```
node scripts/render-thesis-diagrams.cjs
python3 scripts/build-thesis-appendix.py
python3 scripts/build-thesis.py output/dissertation.docx
```

Разметка глав описана в начале `scripts/build-thesis.py`. Скриншоты экранов
(`output/thesis-img/screen-*.png`) пока не сняты — в документе на их месте
заглушки. Готовый .docx в git не кладётся (LFS), он лежит в файлах проекта.
