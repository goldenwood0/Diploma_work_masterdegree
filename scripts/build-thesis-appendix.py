"""Генерирует docs/thesis/95-appendix.md (листинги, инструкции помощника, анкета SUS) из исходного кода."""
import re
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
src = (ROOT / 'server/tutor-provider.ts').read_text()
svc = (ROOT / 'server/tutor.service.ts').read_text().split('\n')
rev = (ROOT / 'server/review.service.ts').read_text().split('\n')
def wrap(lines, width=80):
    out = []
    for l in lines:
        l = l.replace('\t', '  ')
        while len(l) > width:
            cut = l.rfind(' ', 0, width)
            if cut < 20: cut = width
            out.append(l[:cut]); l = '    ' + l[cut:].lstrip()
        out.append(l)
    return '\n'.join(out)
fill = src[src.index('const pinyinKey'):src.index('export interface TutorEnvelope')].rstrip().split('\n')
start = next(i for i, l in enumerate(svc) if 'async ask(' in l)
end = next(i for i in range(start, len(svc)) if svc[i].startswith('  }'))
si = next(i for i, l in enumerate(rev) if 'export function schedule' in l)
instr = re.search(r"tutorInstructions = `(.*?)`;", src, re.S).group(1)
chat = re.search(r"chatInstructions = `(.*?)`;", src, re.S).group(1)
q = (ROOT / 'docs/evaluation/QUESTIONNAIRE.md').read_text()
rows = re.findall(r'^\| (A\d+) \| (.*?) · ', q, re.M)
md = ['# Приложение А\n\nЛистинг основных программных модулей\n',
      'Листинг А.1 – Расчёт интервала повторения (server/review.service.ts)\n\n```\n' + wrap(rev[si:si + 4]) + '\n```\n',
      'Листинг А.2 – Обнаружение и восстановление иероглифов в ответе модели (server/tutor-provider.ts)\n\n```\n' + wrap(fill) + '\n```\n',
      'Листинг А.3 – Обработка запроса к интеллектуальному помощнику (server/tutor.service.ts)\n\n```\n' + wrap(svc[start:end + 1]) + '\n```\n',
      '# Приложение Б\n\nСистемные инструкции интеллектуального помощника\n',
      'Б.1 Инструкция для режимов урока (tutorInstructions)\n\n```\n' + wrap(instr.split('\n')) + '\n```\n',
      'Б.2 Инструкция для свободного чата (chatInstructions)\n\n```\n' + wrap(chat.split('\n')) + '\n```\n',
      '# Приложение В\n\nАнкета пилотного исследования (часть A, шкала SUS)\n',
      'Участник оценивает каждое утверждение по шкале от 1 («совершенно не согласен») до 5 («полностью согласен»). Анкета подготовлена на русском и казахском языках; ниже приведён русский вариант.\n',
      'TABLE[sus]: Утверждения шкалы SUS в анкете\n| № | Утверждение |\n' + '\n'.join(f'| {n} | {t} |' for n, t in rows) + '\n',
      '# Приложение Г\n\nЭкранные формы веб-платформы\n',
      'FIG[scr-catalog]: output/thesis-img/screen-catalog.png | Каталог уроков | 15\n',
      'FIG[scr-quiz]: output/thesis-img/screen-quiz-check.png | Задание теста после проверки ответа с кнопкой «Объясни ошибку» | 15\n',
      'FIG[scr-admin]: output/thesis-img/screen-admin.png | Редактор уроков | 15\n',
      'FIG[scr-reg]: output/thesis-img/p2-register.png | Сообщение после регистрации (ширина телефона) | 7\n']
(ROOT / 'docs/thesis/95-appendix.md').write_text('\n'.join(md))
