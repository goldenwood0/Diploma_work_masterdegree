"""Собирает диссертацию в .docx по требованиям КарУ им. Е.А. Букетова.

Источник: docs/thesis/meta.json (+ meta.local.json с личными данными, вне git), docs/thesis/*.md (по порядку имён), docs/thesis/references.txt.
Запуск: python scripts/build-thesis.py [выходной.docx]

Разметка глав (.md):
  # Заголовок              структурный элемент или глава, с новой страницы
  ## 1.1 Заголовок         подраздел
  ### 1.1.1 Заголовок      пункт
  - текст                  перечисление с тире
  1) текст / а) текст      перечисление с номером (номер пишется вручную)
  TABLE[ключ]: Название    затем строки | a | b |, первая строка — шапка
  FIG[ключ]: путь | Название   рисунок (путь от корня репозитория), ширина — после второй черты в см
  FORMULA[ключ]: текст     формула по центру, номер справа
  ```                      листинг (моноширинный шрифт)
  [@ключ], [@ключ; 45], [@a, @b]   ссылки на источники, номера по порядку появления
  {tab:ключ} {fig:ключ} {eq:ключ}  номер таблицы, рисунка, формулы
  **жирный**               выделение
  PAGEBREAK                разрыв страницы
"""
import json, re, sys, subprocess, tempfile, os
from pathlib import Path
from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK, WD_TAB_ALIGNMENT, WD_TAB_LEADER
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'docs' / 'thesis'
FONT = 'Times New Roman'
INDENT = Cm(1.25)

def set_font(run, size=14, bold=None, italic=None, name=FONT):
    run.font.name = name; run.font.size = Pt(size)
    rpr = run._element.get_or_add_rPr(); fonts = rpr.find(qn('w:rFonts'))
    if fonts is None: fonts = OxmlElement('w:rFonts'); rpr.insert(0, fonts)
    for a in ('w:ascii', 'w:hAnsi', 'w:cs', 'w:eastAsia'): fonts.set(qn(a), name)
    if bold is not None: run.bold = bold
    if italic is not None: run.italic = italic

def fmt(p, align=WD_ALIGN_PARAGRAPH.JUSTIFY, first=INDENT, before=0, after=0, left=None, keep=False):
    pf = p.paragraph_format; pf.alignment = align; pf.first_line_indent = first
    pf.space_before = Pt(before); pf.space_after = Pt(after); pf.line_spacing = 1.0
    if left is not None: pf.left_indent = left
    if keep: pf.keep_with_next = True
    return p

class Builder:
    def __init__(self, meta, refs):
        self.meta = meta; self.refs = refs; self.cited = []
        self.labels = {'tab': {}, 'fig': {}, 'eq': {}}; self.headings = []
        self.doc = Document(); self._styles(); self._page(self.doc.sections[0])

    def _styles(self):
        st = self.doc.styles; normal = st['Normal']; normal.font.name = FONT; normal.font.size = Pt(14)
        normal.element.rPr.rFonts.set(qn('w:eastAsia'), FONT)
        normal.paragraph_format.space_after = Pt(0); normal.paragraph_format.line_spacing = 1.0
        for lvl in (1, 2, 3):
            h = st[f'Heading {lvl}']; h.font.name = FONT; h.font.size = Pt(14); h.font.bold = False
            h.font.italic = False; h.font.color.rgb = None
            rpr = h.element.get_or_add_rPr(); fonts = rpr.find(qn('w:rFonts'))
            if fonts is None: fonts = OxmlElement('w:rFonts'); rpr.insert(0, fonts)
            for a in ('w:ascii', 'w:hAnsi', 'w:cs', 'w:eastAsia'): fonts.set(qn(a), FONT)
            for a in ('w:asciiTheme', 'w:hAnsiTheme', 'w:cstheme', 'w:eastAsiaTheme'):
                if fonts.get(qn(a)) is not None: del fonts.attrib[qn(a)]
            color = rpr.find(qn('w:color'))
            if color is not None: rpr.remove(color)
            pf = h.paragraph_format; pf.space_before = Pt(0); pf.space_after = Pt(0); pf.keep_with_next = True
            pf.first_line_indent = INDENT; pf.alignment = WD_ALIGN_PARAGRAPH.LEFT; pf.line_spacing = 1.0
        for lvl in (1, 2):
            s = st[f'TOC {lvl}'] if f'TOC {lvl}' in [x.name for x in st] else st.add_style(f'TOC {lvl}', 1)
            s.font.name = FONT; s.font.size = Pt(14)

    def _page(self, sec):
        sec.page_height = Cm(29.7); sec.page_width = Cm(21)
        sec.left_margin = Cm(3); sec.right_margin = Cm(1); sec.top_margin = Cm(2); sec.bottom_margin = Cm(2.5)
        sec.footer_distance = Cm(1.25)

    # ---------- текст ----------
    def inline(self, p, text, size=14):
        text = self.resolve(text)
        for part in re.split(r'(\*\*[^*]+\*\*)', text):
            if not part: continue
            bold = part.startswith('**') and part.endswith('**')
            set_font(p.add_run(part[2:-2] if bold else part), size, bold=bold or None)

    def resolve(self, text):
        def cite(m):
            out = []
            for item in m.group(1).split(','):
                item = item.strip(); key, _, page = item.partition(';'); key = key.strip().lstrip('@')
                if key not in self.refs: raise SystemExit(f'Нет источника: {key}')
                if key not in self.cited: self.cited.append(key)
                n = self.cited.index(key) + 1
                out.append(f'{n}; {page.strip()}' if page.strip() else str(n))
            return '[' + ', '.join(out) + ']'
        text = re.sub(r'\[(@[^\]]+)\]', cite, text)
        def label(m):
            kind, key = m.group(1), m.group(2)
            if key not in self.labels[kind]: raise SystemExit(f'Нет метки {kind}:{key}')
            return str(self.labels[kind][key])
        return re.sub(r'\{(tab|fig|eq):([\w-]+)\}', label, text)

    def para(self, text, **kw):
        p = fmt(self.doc.add_paragraph(), **kw); self.inline(p, text); return p

    def blank(self, n=1):
        for _ in range(n): fmt(self.doc.add_paragraph(), first=None)

    def heading(self, text, level, new_page):
        if new_page and len(self.doc.paragraphs) > 0:
            last = self.doc.paragraphs[-1]
            if last.text or last.runs: self.page_break()
        h = self.doc.add_heading('', level=level); fmt(h, align=WD_ALIGN_PARAGRAPH.LEFT, keep=True)
        if level == 1 and not re.match(r'^\d', text) and not text.startswith('Приложение'):
            h.paragraph_format.first_line_indent = INDENT
        set_font(h.add_run(text), 14, bold=False)
        self.headings.append((level, text))
        self.blank(2)

    def page_break(self):
        p = self.doc.add_paragraph(); p.add_run().add_break(WD_BREAK.PAGE); fmt(p, first=None)

    def prescan(self, lines):
        counts = {'tab': 0, 'fig': 0, 'eq': 0}
        for line in lines:
            m = re.match(r'^(TABLE|FIG|FORMULA)\[([\w-]+)\]:', line)
            if m:
                kind = {'TABLE': 'tab', 'FIG': 'fig', 'FORMULA': 'eq'}[m.group(1)]
                counts[kind] += 1; self.labels[kind][m.group(2)] = counts[kind]

    def table(self, key, caption, rows):
        n = self.labels['tab'][key]
        fmt(self.doc.add_paragraph(), first=INDENT, keep=True).add_run(f'Таблица {n}')
        for r in self.doc.paragraphs[-1].runs: set_font(r)
        p = fmt(self.doc.add_paragraph(), align=WD_ALIGN_PARAGRAPH.LEFT, first=INDENT, keep=True); self.inline(p, caption)
        cells = [[c.strip() for c in r.strip().strip('|').split('|')] for r in rows]
        cols = max(len(r) for r in cells)
        t = self.doc.add_table(rows=len(cells), cols=cols); t.style = 'Table Grid'; t.alignment = WD_TABLE_ALIGNMENT.CENTER
        t.autofit = False
        size = 12 if cols < 6 else 10
        longest = [max(max((len(w) for w in (r[j] if j < len(r) else '').split()), default=1) for r in cells) for j in range(cols)]
        weights = [max(min(max(len(r[j]) if j < len(r) else 0 for r in cells), 60), 4) ** 0.7 for j in range(cols)]
        total = sum(weights); widths = [17.0 * w / total for w in weights]
        minw = [min(0.24 * l * size / 12 + 0.3, 4.5) for l in longest]
        for _ in range(5):
            short = [j for j in range(cols) if widths[j] < minw[j]]
            if not short: break
            need = sum(minw[j] - widths[j] for j in short); free = [j for j in range(cols) if j not in short]
            for j in short: widths[j] = minw[j]
            spare = sum(widths[j] for j in free)
            for j in free: widths[j] -= need * widths[j] / spare
        for j, col in enumerate(t.columns): col.width = Cm(widths[j])
        for i, r in enumerate(cells):
            for j in range(cols):
                cell = t.cell(i, j); cell.width = Cm(widths[j]); cp = cell.paragraphs[0]
                fmt(cp, align=WD_ALIGN_PARAGRAPH.CENTER if i == 0 else WD_ALIGN_PARAGRAPH.LEFT, first=None)
                self.inline(cp, r[j] if j < len(r) else '', size=size)
            if i == 0:
                trpr = t.rows[0]._tr.get_or_add_trPr(); hdr = OxmlElement('w:tblHeader'); hdr.set(qn('w:val'), 'true'); trpr.append(hdr)
        self.blank()

    def figure(self, key, spec):
        parts = [s.strip() for s in spec.split('|')]
        path, caption = ROOT / parts[0], parts[1]; width = float(parts[2]) if len(parts) > 2 else 15.5
        n = self.labels['fig'][key]
        p = fmt(self.doc.add_paragraph(), align=WD_ALIGN_PARAGRAPH.CENTER, first=None, keep=True)
        if path.exists(): p.add_run().add_picture(str(path), width=Cm(width))
        else: set_font(p.add_run(f'[Рисунок будет добавлен: {parts[0]}]'), italic=True)
        c = fmt(self.doc.add_paragraph(), align=WD_ALIGN_PARAGRAPH.CENTER, first=None); self.inline(c, f'Рисунок {n}. {caption}')
        self.blank()

    def formula(self, key, text):
        n = self.labels['eq'][key]; self.blank()
        p = fmt(self.doc.add_paragraph(), align=WD_ALIGN_PARAGRAPH.LEFT, first=None)
        tabs = p.paragraph_format.tab_stops
        tabs.add_tab_stop(Cm(8.5), WD_TAB_ALIGNMENT.CENTER); tabs.add_tab_stop(Cm(17), WD_TAB_ALIGNMENT.RIGHT)
        set_font(p.add_run('\t'), 14); r = p.add_run(text); set_font(r, 14, italic=True); set_font(p.add_run(f'\t({n})'), 14)
        self.blank()

    def code(self, lines):
        for line in lines:
            p = fmt(self.doc.add_paragraph(), align=WD_ALIGN_PARAGRAPH.LEFT, first=None)
            set_font(p.add_run(line if line else ' '), 10, name='Courier New')
        self.blank()

    def render(self, text):
        lines = text.split('\n'); i = 0
        while i < len(lines):
            line = lines[i].rstrip()
            if not line: i += 1; continue
            if line.startswith('```'):
                j = i + 1
                while not lines[j].startswith('```'): j += 1
                self.code(lines[i + 1:j]); i = j + 1; continue
            if line == 'PAGEBREAK': self.page_break(); i += 1; continue
            m = re.match(r'^(#{1,3}) (.+)$', line)
            if m:
                lvl = len(m.group(1))
                if lvl > 1 and self.headings and self.doc.paragraphs[-1].text: self.blank(2)
                self.heading(m.group(2), lvl, lvl == 1); i += 1; continue
            m = re.match(r'^TABLE\[([\w-]+)\]: (.+)$', line)
            if m:
                rows = []; i += 1
                while i < len(lines) and lines[i].startswith('|'):
                    if not re.match(r'^\|[\s:-]+\|', lines[i]) or re.search(r'[\wА-я]', lines[i]): rows.append(lines[i])
                    i += 1
                self.table(m.group(1), m.group(2), rows); continue
            m = re.match(r'^FIG\[([\w-]+)\]: (.+)$', line)
            if m: self.figure(m.group(1), m.group(2)); i += 1; continue
            m = re.match(r'^FORMULA\[([\w-]+)\]: (.+)$', line)
            if m: self.formula(m.group(1), m.group(2)); i += 1; continue
            if line.startswith('- '): self.para('– ' + line[2:]); i += 1; continue
            if re.match(r'^(\d+|[а-яё])\) ', line): self.para(line); i += 1; continue
            if line.startswith('где '):
                self.para(line, first=None); i += 1; continue
            # абзац может занимать несколько строк
            buf = [line]; i += 1
            while i < len(lines) and lines[i].strip() and not re.match(r'^(#|- |\d+\) |[а-яё]\) |TABLE|FIG|FORMULA|```|PAGEBREAK|\|)', lines[i]):
                buf.append(lines[i].strip()); i += 1
            self.para(' '.join(buf))

    # ---------- титульные страницы ----------
    def center(self, text, before=0, size=14, bold=False):
        p = fmt(self.doc.add_paragraph(), align=WD_ALIGN_PARAGRAPH.CENTER, first=None, before=before)
        set_font(p.add_run(text), size, bold=bold or None); return p

    def right(self, text, left=Cm(9)):
        p = fmt(self.doc.add_paragraph(), align=WD_ALIGN_PARAGRAPH.LEFT, first=None, left=left)
        set_font(p.add_run(text)); return p

    def cover(self):
        m = self.meta
        for line in m['ministry']: self.center(line)
        self.blank(8); self.center(m['author_short'])
        self.blank(2); self.center(m['topic'], bold=True)
        self.blank(2); self.center('ДИССЕРТАЦИОННАЯ РАБОТА', bold=True)
        self.blank(2); self.center('Образовательная программа'); self.center(m['program'])
        self.blank(14); self.center(f"г. {m['city']}"); self.center(m['year'])

    def title(self):
        m = self.meta
        for line in m['ministry']: self.center(line)
        self.blank(2)
        for line in ['«Допущен к защите»', 'Заведующий кафедрой', f"«{m['department']}»", m['head_title'], f"___________ {m['head']}"]:
            self.right(line)
        self.blank(3); self.center('ДИССЕРТАЦИОННАЯ РАБОТА', bold=True); self.center('на тему:')
        self.center(f"«{m['topic']}»"); self.blank()
        self.center('по образовательной программе'); self.center(m['program']); self.blank()
        self.center('Искомая степень: магистр'); self.blank(3)
        for line in ['Выполнил: магистрант', m['author_short'], '____________(подпись)', '',
                     f"Научный руководитель: {m['supervisor_title']}", m['supervisor'], '____________(подпись)']:
            self.right(line)
        self.blank(6); self.center(f"г. {m['city']}"); self.center(m['year'])

    def task(self):
        m = self.meta
        for line in m['ministry'][1:]: self.center(line)
        self.center(f"Факультет {m['faculty']}"); self.center(f"Образовательная программа {m['program']}")
        self.center(f"Кафедра {m['department']}"); self.blank()
        for line in ['УТВЕРЖДАЮ', 'Заведующий кафедрой', m['department'].lower(), f"____________ {m['head']}", '«___» __________ 20__ г.']:
            self.right(line)
        self.blank(); self.center('ЗАДАНИЕ', bold=True); self.center('для выполнения выпускной работы'); self.blank()
        self.para(f"Магистранту {m['author_full_dative']}", first=None)
        self.para(f"{m['course_group']}, {m['program']}, очная", first=None)
        t = m['task']
        self.para(f"1. Тема выпускной работы: {m['topic']}.", first=None)
        self.para(f"Утверждена приказом Председателя Правления – Ректора НАО «Карагандинский университет имени академика Е.А. Букетова» от {m['order']}.", first=None)
        self.para(f"2. Срок сдачи магистрантом законченной работы: {m['deadline']}.", first=None)
        self.para('3. Исходные данные к работе (законы, литературные источники, лабораторно-производственные данные):', first=None)
        for k, s in enumerate(t['sources'], 1): self.para(f'{k}) {s}', first=None, left=INDENT)
        self.para('4. Перечень вопросов, подлежащих разработке в выпускной работе:', first=None)
        for k, s in enumerate(t['questions'], 1): self.para(f'{k}) {s};' if k < len(t['questions']) else f'{k}) {s}.', first=None, left=INDENT)
        self.para('5. Перечень графических материалов (чертежи, таблицы, диаграммы и т.д.):', first=None)
        for s in t['graphics']: self.para(f'– {s};', first=None, left=INDENT)
        self.para('6. Перечень рекомендуемых источников:', first=None)
        for k, s in enumerate(t['recommended'], 1): self.para(f'{k}) {s}', first=None, left=INDENT)
        self.para('7. График выполнения выпускной работы', first=None, keep=True)
        rows = [['№', 'Этапы работы', 'Сроки выполнения', 'Примечание']] + [[str(k)] + r for k, r in enumerate(t['schedule'], 1)]
        tb = self.doc.add_table(rows=len(rows), cols=4); tb.style = 'Table Grid'; tb.autofit = False
        for j, col in enumerate(tb.columns): col.width = Cm([1, 8, 4, 4][j])
        for i, r in enumerate(rows):
            for j, v in enumerate(r):
                tb.cell(i, j).width = Cm([1, 8, 4, 4][j])
                cp = tb.cell(i, j).paragraphs[0]; fmt(cp, align=WD_ALIGN_PARAGRAPH.LEFT, first=None); set_font(cp.add_run(v), 12)
        self.blank()
        self.para(f"Дата выдачи задания: {t['issued']}", first=None)
        self.para(f"Научный руководитель: ___________ {m['supervisor_title']} {m['supervisor']}", first=None)
        self.para(f"Задание принял: магистрант ______________ {m['author_short']}", first=None)

    # ---------- содержание ----------
    def toc(self, pages):
        p = fmt(self.doc.add_paragraph(), align=WD_ALIGN_PARAGRAPH.CENTER, first=None); set_font(p.add_run('Содержание'))
        self.blank()
        first = True
        for level, text in self.toc_entries:
            p = fmt(self.doc.add_paragraph(style='TOC 1' if level == 1 else 'TOC 2'), align=WD_ALIGN_PARAGRAPH.LEFT, first=None)
            p.paragraph_format.left_indent = Cm(0 if level == 1 else 0.5)
            p.paragraph_format.tab_stops.add_tab_stop(Cm(17), WD_TAB_ALIGNMENT.RIGHT, WD_TAB_LEADER.DOTS)
            if first:
                self._fld(p, 'begin'); r = p.add_run(' TOC \\o "1-2" \\h \\z \\u '); r._element.tag  # noqa
                instr = OxmlElement('w:instrText'); instr.set(qn('xml:space'), 'preserve'); instr.text = ' TOC \\o "1-2" \\h \\z \\u '
                p.runs[-1]._element.clear(); p.runs[-1]._element.append(instr); self._fld(p, 'separate'); first = False
            set_font(p.add_run(f"{text}\t{pages.get(text, '')}"))
        self._fld(self.doc.paragraphs[-1], 'end')

    def _fld(self, p, kind):
        r = p.add_run(); f = OxmlElement('w:fldChar'); f.set(qn('w:fldCharType'), kind); r._element.append(f)

    def footer_numbers(self, sec, numbered):
        sec.footer.is_linked_to_previous = False
        fp = sec.footer.paragraphs[0]; fp.alignment = WD_ALIGN_PARAGRAPH.CENTER
        for r in list(fp.runs): r._element.getparent().remove(r._element)
        if numbered:
            self._fld(fp, 'begin'); r = fp.add_run(); instr = OxmlElement('w:instrText'); instr.set(qn('xml:space'), 'preserve')
            instr.text = ' PAGE '; r._element.append(instr); self._fld(fp, 'end')
            for r in fp.runs: set_font(r, 14)

    def build(self, chapters, pages):
        self.cover(); self.footer_numbers(self.doc.sections[0], False)
        for part in (self.title, self.task):
            sec = self.doc.add_section(WD_SECTION.NEW_PAGE); self._page(sec); self.footer_numbers(sec, False); part()
        sec = self.doc.add_section(WD_SECTION.NEW_PAGE); self._page(sec); self.footer_numbers(sec, False); self.toc(pages)
        terms, rest = chapters[0], chapters[1:]
        sec = self.doc.add_section(WD_SECTION.NEW_PAGE); self._page(sec); self.footer_numbers(sec, True)
        first_numbered = True
        for name, text in [terms] + rest:
            if name.startswith('90') and not self.bib_done and False: pass
            if name.startswith('01'):
                # Первый лист Введения не нумеруется: отдельный раздел с особым первым колонтитулом
                sec = self.doc.add_section(WD_SECTION.NEW_PAGE); self._page(sec); self.footer_numbers(sec, True)
                sec.different_first_page_header_footer = True
                sec.first_page_footer.is_linked_to_previous = False
            if name.startswith('95'): self.bibliography()
            self.render(text)
        if not any(n.startswith('95') for n, _ in chapters): self.bibliography()

    bib_done = False
    def bibliography(self):
        self.heading('Список использованных источников', 1, True)
        for k, key in enumerate(self.cited, 1):
            self.para(f'{k} {self.refs[key]}')
        self.bib_done = True

def load():
    meta = json.loads((SRC / 'meta.json').read_text(encoding='utf-8'))
    # Личные данные автора хранятся только локально, вне git
    local = SRC / 'meta.local.json'
    if local.exists(): meta.update(json.loads(local.read_text(encoding='utf-8')))
    refs = {}
    for line in (SRC / 'references.txt').read_text(encoding='utf-8').splitlines():
        if line.strip() and not line.startswith('#'):
            key, _, text = line.partition('|'); refs[key.strip()] = text.strip()
    chapters = [(p.name, p.read_text(encoding='utf-8')) for p in sorted(SRC.glob('[0-9]*.md'))]
    return meta, refs, chapters

def make(out, pages):
    meta, refs, chapters = load()
    b = Builder(meta, refs)
    b.prescan('\n'.join(t for _, t in chapters).split('\n'))
    # заголовки для содержания (первые два уровня), в порядке появления
    entries = []
    for name, text in chapters:
        if name.startswith('95'): entries.append((1, 'Список использованных источников'))
        for m in re.finditer(r'^(#{1,2}) (.+)$', text, re.M): entries.append((len(m.group(1)), m.group(2)))
    if not any(n.startswith('95') for n, _ in chapters): entries.append((1, 'Список использованных источников'))
    b.toc_entries = entries
    b.build(chapters, pages)
    b.doc.save(out)
    unused = [k for k in refs if k not in b.cited]
    return b, unused

def page_map(docx_path, entries):
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(['soffice', '--headless', '--convert-to', 'pdf', '--outdir', tmp, str(docx_path)], check=True, capture_output=True)
        pdf = Path(tmp) / (Path(docx_path).stem + '.pdf')
        txt = subprocess.run(['pdftotext', '-layout', str(pdf), '-'], check=True, capture_output=True, text=True).stdout
    pages = txt.split('\f'); found = {}; start = 4  # после обложки, титула, задания
    norm = lambda s: re.sub(r'\s+', ' ', s).strip()
    for level, text in entries:
        for k in range(start, len(pages)):
            lines = [norm(l) for l in pages[k].splitlines()]
            if any(l == text or (len(text) > 50 and l and text.startswith(l) and len(l) > 30) for l in lines):
                found[text] = k + 1; start = k; break
    return found, len(pages) - 1

if __name__ == '__main__':
    out = Path(sys.argv[1] if len(sys.argv) > 1 else ROOT / 'output' / 'dissertation.docx'); out.parent.mkdir(parents=True, exist_ok=True)
    b, unused = make(out, {})
    pages, total = page_map(out, b.toc_entries)
    b, unused = make(out, pages)
    pages2, total = page_map(out, b.toc_entries)
    if pages2 != pages: b, unused = make(out, pages2)
    print(f'Готово: {out}; страниц ≈ {total}; источников в списке: {len(b.cited)}; таблиц {len(b.labels["tab"])}, рисунков {len(b.labels["fig"])}')
    if unused: print('Не процитированы:', ', '.join(unused))
    missing = [t for _, t in b.toc_entries if t not in pages2]
    if missing: print('Не найдены страницы для:', missing)
