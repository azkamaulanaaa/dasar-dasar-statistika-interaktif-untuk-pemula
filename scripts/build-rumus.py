#!/usr/bin/env python3
"""Generate MathML for the website and editable Word equations from materi.js."""

import argparse
import json
from pathlib import Path
import re
import subprocess
from tempfile import TemporaryDirectory

from docx import Document
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor


ROOT = Path(__file__).resolve().parents[1]
INLINE = re.compile(r'\$([^$\n]+)\$')
MATHML = re.compile(r'<math\b[\s\S]*?</math>')
LABELS = ['Mudah', 'Sedang', 'Sulit', 'Sangat sulit']


def run(args, payload=''):
    result = subprocess.run(args, input=payload, capture_output=True, text=True, check=True)
    if result.stderr:
        raise RuntimeError(result.stderr)
    return result.stdout


def latex_lines(source):
    return [line for line in source.splitlines() if line]


def add_math(latex, display=False):
    return {'t': 'Math', 'c': [{'t': 'DisplayMath' if display else 'InlineMath'}, latex]}


def words(text):
    parts = INLINE.split(text)
    return [
        add_math(part) if i % 2 else {'t': 'Str', 'c': part}
        for i, part in enumerate(parts) if part
    ]


def para(*content):
    return {'t': 'Para', 'c': list(content)}


def heading(level, text):
    return {'t': 'Header', 'c': [level, ['', [], []], words(text)]}


def compile_math(base, equations, display):
    blocks = [para(add_math(latex, latex in display)) for latex in equations]
    request = {**base, 'blocks': blocks}
    output = run(['pandoc', '--from=json', '--to=html5', '--mathml'], json.dumps(request))
    rendered = MATHML.findall(output)
    if len(rendered) != len(equations):
        raise ValueError(f'Pandoc emitted {len(rendered)} of {len(equations)} equations')
    return dict(zip(equations, rendered, strict=True))


def word_reference(path):
    doc = Document()
    page = doc.sections[0]
    page.page_width, page.page_height = Inches(8.5), Inches(11)
    page.top_margin = page.bottom_margin = page.left_margin = page.right_margin = Inches(1)
    for name in ['Normal', 'Body Text', 'First Paragraph', 'Title', 'Subtitle',
                 'Heading 1', 'Heading 2', 'Heading 3', 'List Paragraph', 'Caption']:
        if name not in doc.styles:
            continue
        style = doc.styles[name]
        style.font.name = 'Times New Roman'
        style.font.size = Pt(12)
        style.font.color.rgb = RGBColor.from_string('000000')
        style.paragraph_format.line_spacing = 1.1
        style.paragraph_format.space_after = Pt(6)
        fonts = style.element.get_or_add_rPr().rFonts
        for attribute in ('asciiTheme', 'hAnsiTheme', 'eastAsiaTheme', 'cstheme'):
            fonts.attrib.pop(qn(f'w:{attribute}'), None)
        if name.startswith('Heading'):
            style.font.bold = True
            style.font.italic = False
            style.font.size = Pt({'Heading 1': 15, 'Heading 2': 13, 'Heading 3': 12}[name])
            style.paragraph_format.space_before = Pt(9)
            style.paragraph_format.keep_with_next = True
    doc.styles['Title'].font.size = Pt(19)
    doc.styles['Title'].font.bold = True
    for border in doc.styles['Title'].element.xpath('./w:pPr/w:pBdr/w:bottom'):
        border.set(qn('w:val'), 'nil')
    field = OxmlElement('w:fldSimple')
    field.set(qn('w:instr'), 'PAGE')
    footer = page.footer.paragraphs[0]
    footer.alignment = 2
    footer._p.append(field)
    doc.save(path)


def build_word(base, chapters, tables, notes):
    blocks = [para(*words('Kumpulan rumus teori dan pembahasan untuk Statistika EKU60004. '
                          'Persamaan dapat disalin dan diedit melalui editor persamaan Microsoft Word.'))]
    for i, chapter in enumerate(chapters, start=1):
        blocks.append(heading(1, f"Bab {i}. {chapter['judul']}"))
        for topic in chapter['materi']:
            equations = latex_lines(topic['rumus'])
            if equations:
                blocks.append(heading(2, topic['judul']))
                blocks.extend(para(add_math(latex, True)) for latex in equations)
        blocks.append(heading(2, 'Contoh perhitungan'))
        for difficulty, exercise in zip(LABELS, chapter['latihan'], strict=True):
            if not any(INLINE.search(step) for step in exercise['langkah']):
                continue
            blocks.append(heading(3, f"{exercise['judul']} ({difficulty.lower()})"))
            blocks.append(para(*words(exercise['tanya'])))
            items = [[para(*words(step))] for step in exercise['langkah']]
            blocks.append({'t': 'OrderedList', 'c': [[1, {'t': 'Decimal'}, {'t': 'Period'}], items]})
    blocks.append(heading(1, 'Tabel Distribusi'))
    for key, table in tables.items():
        table_notes = notes[f'tabel-{key}']
        blocks.extend([heading(2, table['nama']), para(*words(table['pengantar']))])
        instructions = [[para(*words(line))] for line in table['baca']]
        blocks.append({'t': 'OrderedList', 'c': [[1, {'t': 'Decimal'}, {'t': 'Period'}], instructions]})
        blocks.append(para(*words(table['catatan'])))
        for latex, *_ in table['rumus']:
            blocks.extend(word_table_equation(latex, table_notes))
        for difficulty, title, question, steps in table['contoh']:
            blocks.extend([heading(3, f'{title} ({difficulty.lower()})'), para(*words(question))])
            items = []
            for prose, *equation in steps:
                item = [para(*words(prose))]
                if equation:
                    item.extend(word_table_equation(equation[0], table_notes))
                items.append(item)
            blocks.append({'t': 'OrderedList', 'c': [[1, {'t': 'Decimal'}, {'t': 'Period'}], items]})
        blocks.extend(para({'t': 'Link', 'c': [['', [], []], words(title), [url, '']]})
                      for title, url in table['sumber'])
    blocks.extend([
        heading(1, 'Rujukan'),
        para(*words('RPS Statistika EKU60004, Universitas Brawijaya. Daftar bacaan sesuai bab tersedia pada halaman Referensi di situs.')),
    ])
    meta = {'title': {'t': 'MetaInlines', 'c': words('Rumus dan Contoh Statistika')},
            'lang': {'t': 'MetaString', 'c': 'id-ID'}}
    data = {**base, 'meta': meta, 'blocks': blocks}
    with TemporaryDirectory() as folder:
        ref = Path(folder) / 'reference.docx'
        word_reference(ref)
        run(['pandoc', '--from=json', '--to=docx', '--reference-doc', str(ref),
             '--output', str(ROOT / 'assets/Rumus-Statistika-OMML.docx')], json.dumps(data))


def word_table_equation(latex, notes):
    items = []
    for symbol, meaning in notes[latex]:
        label = words(symbol[1:]) if symbol.startswith('!') else [add_math(symbol)]
        items.append([para(*label, *words(' — ' + meaning))])
    return [para(add_math(latex, True)), {'t': 'BulletList', 'c': items}]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--web-only', action='store_true', help='Perbarui MathML tanpa membuat ulang dokumen Word.')
    args = parser.parse_args()
    source = (ROOT / 'assets/materi.js').read_text(encoding='utf-8')
    chapters = json.loads(run(['node'], source + '\nprocess.stdout.write(JSON.stringify(BAB));'))
    table_source = (ROOT / 'assets/distribusi-materi.js').read_text(encoding='utf-8')
    tables, symbols = json.loads(run(['node'], table_source +
                                     '\nprocess.stdout.write(JSON.stringify([DISTRIBUSI_MATERI,DISTRIBUSI_NOTASI]));'))
    base = json.loads(run(['pandoc', '--from=markdown', '--to=json']))
    display = [latex for chapter in chapters for topic in chapter['materi']
               for latex in latex_lines(topic['rumus'])]
    inline = [latex for chapter in chapters for item in chapter['latihan']
              for step in item['langkah'] for latex in INLINE.findall(step)]
    notes = json.loads((ROOT / 'scripts/notasi.json').read_text(encoding='utf-8'))
    labels = []
    for chapter in chapters:
        chapter_notes = notes[chapter['id']]
        formulas = {latex for topic in chapter['materi'] for latex in latex_lines(topic['rumus'])}
        formulas.update(latex for exercise in chapter['latihan']
                        for step in exercise['langkah'] for latex in INLINE.findall(step))
        if set(chapter_notes) != formulas:
            raise ValueError(f"Keterangan notasi belum sesuai dengan rumus di {chapter['id']}")
        for entries in chapter_notes.values():
            if not entries or any(not label or not description for label, description in entries):
                raise ValueError(f"Daftar notasi kosong di {chapter['id']}")
            labels.extend(label for label, _ in entries if not label.startswith('!'))
    for key, table in tables.items():
        table_notes = {}
        formulas = table['rumus'] + [step[1:] for exercise in table['contoh']
                                      for step in exercise[3] if len(step) > 1]
        for latex, *entries in formulas:
            definitions = [symbols[name] for name in entries]
            if not definitions:
                raise ValueError(f'Keterangan notasi kosong pada tabel {key}: {latex}')
            if latex in table_notes and table_notes[latex] != definitions:
                raise ValueError(f'Keterangan notasi ganda pada tabel {key}: {latex}')
            table_notes[latex] = definitions
            labels.extend(label for label, _ in definitions if not label.startswith('!'))
        notes[f'tabel-{key}'] = table_notes
        display.extend(table_notes)
    equations = list(dict.fromkeys(display + inline + labels))
    mathml = compile_math(base, equations, set(display))
    generated = ROOT / 'assets/rumus.js'
    generated.write_text("'use strict';\n// Dibuat dengan scripts/build-rumus.py.\n"
                         'const RUMUS_MATHML = ' + json.dumps(mathml, ensure_ascii=False, indent=2) + ';\n'
                         'const NOTASI_RUMUS = ' + json.dumps(notes, ensure_ascii=False, separators=(',', ':')) + ';\n',
                         encoding='utf-8')
    if not args.web_only:
        build_word(base, chapters, tables, notes)
    print(f'{len(display)} rumus teori dan {len(inline)} rumus pembahasan disertai keterangan notasi.')


if __name__ == '__main__':
    main()
