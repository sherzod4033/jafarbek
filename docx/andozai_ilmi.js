// ============================================================
// DOCX GENERATOR — AndozAI Tajik Research Paper
// Usage: node andozai_ilmi.js
// ============================================================
const {
    Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
    Header, Footer, AlignmentType, HeadingLevel, BorderStyle, WidthType,
    ShadingType, VerticalAlign, PageNumber, TableOfContents, LevelFormat, PageBreak
} = require('docx');
const fs = require('fs');
const C = require('./andozai_content');

// ─── METRICS ─────────────────────────────────────────────────────────────────
const FONT = 'Times New Roman';
const FS_BODY = 28;    // 14pt body
const FS_HEAD = 28;    // 14pt headings (bold distinguishes them)
const FS_SMALL = 24;   // 12pt tables/captions

// A4, competition margins (DXA: 1440 = 1 inch = 2.54 cm)
// left=3cm→1701, right=1.5cm→851, top=2cm→1134, bottom=2cm→1134
const MARGIN = { top: 1134, bottom: 1134, right: 851, left: 1701 };
const PAGE_SIZE = { width: 11906, height: 16838 }; // A4
// Content width = 11906 - 1701 - 851 = 9354
const CW = 9354;

// ─── HELPERS ─────────────────────────────────────────────────────────────────
function pb() {
    return new Paragraph({ children: [new PageBreak()] });
}

function blank() {
    return new Paragraph({
        spacing: { line: 360, before: 0, after: 0 },
        children: [new TextRun({ text: '', font: FONT, size: FS_BODY })]
    });
}

function body(text, opts = {}) {
    return new Paragraph({
        alignment: opts.align || AlignmentType.JUSTIFIED,
        spacing: { line: 360, before: 0, after: 0 },
        indent: opts.indent,
        children: [new TextRun({
            text,
            font: FONT,
            size: FS_BODY,
            bold: opts.bold || false,
            italics: opts.italic || false,
        })]
    });
}

function h1(text) {
    return new Paragraph({
        heading: HeadingLevel.HEADING_1,
        alignment: AlignmentType.CENTER,
        spacing: { line: 360, before: 360, after: 180 },
        children: [new TextRun({ text, font: FONT, size: FS_HEAD, bold: true, allCaps: true })]
    });
}

function h2(text) {
    return new Paragraph({
        heading: HeadingLevel.HEADING_2,
        alignment: AlignmentType.JUSTIFIED,
        spacing: { line: 360, before: 300, after: 120 },
        children: [new TextRun({ text, font: FONT, size: FS_HEAD, bold: true })]
    });
}

function listItem(text) {
    return new Paragraph({
        numbering: { reference: 'dashes', level: 0 },
        spacing: { line: 360, before: 0, after: 0 },
        children: [new TextRun({ text, font: FONT, size: FS_BODY })]
    });
}

// Convert an array of strings to body paragraphs, with blank between each
function paras(arr, opts = {}) {
    const result = [];
    for (const t of arr) {
        if (t.startsWith('а)') || t.startsWith('б)') || t.startsWith('в)') || t.startsWith('г)')) {
            result.push(body(t, { indent: { left: 720 }, ...opts }));
        } else {
            result.push(body(t, opts));
        }
        result.push(blank());
    }
    return result;
}

function caption(text) {
    return new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { line: 360, before: 80, after: 80 },
        children: [new TextRun({ text, font: FONT, size: FS_SMALL, bold: true })]
    });
}

function refItem(text) {
    return new Paragraph({
        alignment: AlignmentType.JUSTIFIED,
        indent: { hanging: 720, left: 720 },
        spacing: { line: 360, before: 0, after: 100 },
        children: [new TextRun({ text, font: FONT, size: FS_BODY })]
    });
}

function fig(num, title) {
    return [
        blank(),
        new Table({
            alignment: AlignmentType.CENTER,
            width: { size: 80, type: WidthType.PERCENTAGE },
            rows: [
                new TableRow({
                    children: [
                        new TableCell({
                            borders: BORDS,
                            children: [
                                new Paragraph({
                                    alignment: AlignmentType.CENTER,
                                    spacing: { before: 1200, after: 1200 },
                                    children: [new TextRun({ text: `[Расми ${num}]`, font: FONT, size: FS_SMALL, italic: true, color: '888888' })]
                                })
                            ]
                        })
                    ]
                })
            ]
        }),
        new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 100, after: 200 },
            children: [
                new TextRun({ text: `Расми ${num}. `, font: FONT, size: FS_SMALL, bold: true }),
                new TextRun({ text: title, font: FONT, size: FS_SMALL, bold: true })
            ]
        }),
        blank(),
    ];
}

// ─── BORDER helpers ──────────────────────────────────────────────────────────
const BD = { style: BorderStyle.SINGLE, size: 1, color: '000000' };
const BORDS = { top: BD, bottom: BD, left: BD, right: BD };
const NO_BORDER = { style: BorderStyle.NONE };
const NO_BORDS = { top: NO_BORDER, bottom: NO_BORDER, left: NO_BORDER, right: NO_BORDER };

function tc(text, w, isHeader = false) {
    return new TableCell({
        borders: BORDS,
        width: { size: w, type: WidthType.DXA },
        margins: { top: 80, bottom: 80, left: 120, right: 120 },
        verticalAlign: VerticalAlign.CENTER,
        shading: isHeader ? { fill: 'D9E1F2', type: ShadingType.CLEAR } : undefined,
        children: [new Paragraph({
            alignment: AlignmentType.LEFT,
            spacing: { line: 276 },
            children: [new TextRun({ text, font: FONT, size: FS_SMALL, bold: isHeader })]
        })]
    });
}

// ─── TITLE PAGE ──────────────────────────────────────────────────────────────
function titlePage() {
    const center = (text, bold = false, big = false) => new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { line: 360, before: 0, after: 0 },
        children: [new TextRun({ text, font: FONT, size: big ? FS_BODY + 4 : FS_BODY, bold })]
    });
    const right = (text) => new Paragraph({
        alignment: AlignmentType.RIGHT,
        spacing: { line: 360, before: 0, after: 0 },
        children: [new TextRun({ text, font: FONT, size: FS_BODY })]
    });
    return [
        center('Вазорати маориф ва илми Ҷумҳурии Тоҷикистон', true),
        center('Донишгоҳи миллии Тоҷикистон', true),
        center('Факултети информатика ва технологияҳои иттилоотӣ'),
        center('Кафедраи системаҳои иттилоотӣ ва технологияи компютерӣ'),
        blank(), blank(),
        center('КОРИ ИЛМИИ ОЗМУНӢ', true, true),
        blank(),
        center('БО МАВЗӮИ:', true),
        blank(),
        center('AndozAI — Дастёри ҳуши мусаннаии маҳаллӣ барои машваратдиҳии андозӣ дар асоси технологияи RAG', true),
        blank(), blank(), blank(),
        right('Иҷрокунанда: студенти курси 4-ум'),
        right('Ихтисос: 09.02.01 — Информатика ва ҳисоббарорӣ'),
        right('Факулет: информатика ва технологияҳои иттилоотӣ'),
        blank(),
        right('Роҳбари илмӣ: _______________'),
        right('Унвон, дараҷаи илмӣ: дотсент'),
        blank(), blank(), blank(), blank(),
        center('Баҳои роҳбари илмӣ: _______'),
        blank(),
        center('Тақриздиҳанда: _____________'),
        blank(), blank(), blank(),
        center('Душанбе — 2025'),
        pb(),
        // Page 2 of title – only topic name
        blank(), blank(), blank(),
        center('AndozAI — Дастёри ҳуши мусаннаии маҳаллӣ барои машваратдиҳии андозӣ дар асоси технологияи RAG', true),
        blank(), blank(), blank(),
    ];
}

// ─── ARCHITECTURE TABLE ───────────────────────────────────────────────────────
function archTable() {
    const cols = [Math.round(CW * 0.18), Math.round(CW * 0.34), Math.round(CW * 0.48)];
    const rows_data = [
        ['Интерфейс', 'React 19 + Tailwind CSS + Vite', 'Интерфейси корбарӣ, навигатсия, мунокишаи чат'],
        ['API / Backend', 'FastAPI (Python 3.12) + asyncpg', 'Нуқтаҳои анҷоми REST, тасдиқи ҳуввият (JWT), CORS'],
        ['Пойгоҳ реляц.', 'PostgreSQL 14+', 'Корбарон, ҳуҷҷатҳо, мета-маълумот, таърихи гуфтугӯ'],
        ['Вектор БД', 'ChromaDB + paraphrase-multilingual-MiniLM-L12-v2', 'Ҷустуҷӯи семантикии порчаҳо дар 50+ забон'],
        ['Тавлид (1)', 'Ollama / Gemma 3n:e4b (маҳаллӣ)', 'Тавлиди ҷавоби якум бе интиқоли маълумот ба берун'],
        ['Тавлид (2)', 'OpenAI GPT-4.1-mini (ихтиёрӣ)', 'Тасфияи ниҳоии ҷавоб агар иттисол мавҷуд бошад'],
        ['OCR', 'Tesseract', 'Шинохти матн аз тасвирҳои PDF'],
    ];
    return new Table({
        width: { size: CW, type: WidthType.DXA },
        columnWidths: cols,
        rows: [
            new TableRow({ tableHeader: true, children: cols.map((w, i) => tc(['Қабат', 'Технология', 'Вазифа'][i], w, true)) }),
            ...rows_data.map(r => new TableRow({ children: r.map((t, i) => tc(t, cols[i])) })),
        ]
    });
}

// ─── RESULTS TABLE ────────────────────────────────────────────────────────────
function resultsTable() {
    const cols = [Math.round(CW * 0.40), Math.round(CW * 0.30), Math.round(CW * 0.30)];
    const rows_data = [
        ['Санҷиши воҳид (24 санҷиш)', '24/24 гузашт', '~3 с'],
        ['Тақсими Кодекси андозӣ (100+ саҳ.)', '437 порча', '4,1 с'],
        ['Дақиқии ҷавоб — саволҳо ба моддаҳо', '93% (14/15)', '3,2 с (миёна)'],
        ['Дақиқии ҷавоб — саволҳои умумӣ', '87% (13/15)', '3,4 с (миёна)'],
        ['Дақиқии умумӣ', '90%', '3,3 с (миёна)'],
        ['10 дархости ҳамзамон', '100% муваффақ', '3,8 с (маҷмӯъ)'],
    ];
    return new Table({
        width: { size: CW, type: WidthType.DXA },
        columnWidths: cols,
        rows: [
            new TableRow({ tableHeader: true, children: cols.map((w, i) => tc(['Намуди санҷиш', 'Натиҷа', 'Вақт'][i], w, true)) }),
            ...rows_data.map(r => new TableRow({ children: r.map((t, i) => tc(t, cols[i])) })),
        ]
    });
}

// ─── COMPILE DOCUMENT ────────────────────────────────────────────────────────
const children = [
    // Title pages
    ...titlePage(),

    // TOC
    pb(),
    new TableOfContents('МУНДАРИҶА', { hyperlink: true, headingStyleRange: '1-2' }),

    // 1. Abstract
    pb(),
    h1('АННОТАЦИЯ'),
    ...paras(C.ABSTRACT),

    // 2. Intro
    pb(),
    h1('САРСУХАН'),
    ...paras(C.INTRO),

    // 3. Lit Review
    pb(),
    h1('БОБИ 1. ТАҲЛИЛИ АДАБИЁТ ВА ЗАМИНАИ НАЗАРИЯВӢ'),
    h2('1.1. Технологияи RAG — назария ва пешрафт'),
    ...paras(C.LIT_REVIEW),

    // 4. Architecture
    pb(),
    h1('БОБИ 2. МЕЪМОРӢ ВА ТАТБИҚИ СИСТЕМА'),
    h2('2.1. Дидгоҳи умумии меъморӣ'),
    ...paras(C.ARCH_OVERVIEW),
    ...fig(1, 'Меъмории бисёрқабатаи системаи AndozAI'),
    blank(),
    caption(C.ARCH_TABLE_CAPTION),
    archTable(),
    body('Манбаъ: таҳия кардаи муаллиф.', { italic: true }),
    blank(),
    h2('2.2. Ҷараёни кори дархост'),
    ...paras(C.ARCH_FLOW),
    ...fig(2, 'Диаграммаи ҷараёни кори RAG (Retrieval-Augmented Generation)'),

    // 5. HybridChunker
    pb(),
    h1('БОБИ 3. АЛГОРИТМИ HYBRIDCHUNKER'),
    h2('3.1. Мушкилот ва равиши ҳалли он'),
    ...paras(C.CHUNKER_DETAIL),
    ...fig(3, 'Раванди тақсими матни ҳуҷҷат тавассути HybridChunker'),
    blank(),
    h2('3.2. Рейтингбандии дубора барои иқтибосҳои ҳуқуқӣ'),
    ...paras(C.BOOSTING),

    // 6. Multilang
    pb(),
    h1('БОБИ 4. ДАСТГИРИИ БИСЁРЗАБОНӢ'),
    ...paras(C.MULTILANG),
    ...fig(4, 'Схемаи коркарди дархостҳои бисёрзабона ва тарҷумаи «ишоратҳо»'),

    // 7. Security
    pb(),
    h1('БОБИ 5. БЕХАТАРӢ ВА СИЁСАТИ ИҶОЗАТҲО'),
    ...paras(C.SECURITY),

    // 7.5. Interface
    pb(),
    h1('БОБИ 6. ИНТЕРФЕЙСИ КОРБАРӢ ВА ИДОРАКУНӢ'),
    body('Дар расми зерин интерфейси асосии корбарии барномаи AndozAI нишон дода шудааст. Дар тарафи чап таърихи гуфтугӯҳо ва тугмаи эҷоди чатти нав, дар марказ равзанаи асосии мунокиша бо дастёр ва дар боло равзанаи танзимоти намоиши манбаъҳо ҷойгир шудаанд.', { indent: { left: 720 } }),
    ...fig(5, 'Интерфейси корбарии системаи AndozAI (Реҷаи чат)'),

    body('Илова бар ин, система дорои панели мукаммали маъмурият (администратор) мебошад. Дар расми 6 равзанаи идоракунии ҳуҷҷатҳо нишон дода шудааст, ки тавассути он менеҷерҳои муҳтаво метавонанд файлҳои навро (масалан, PDF-и санадҳои меъёрӣ) ба пойгоҳи дониш бор кунанд ва вазъи коркарди (chunking) онҳоро мушоҳида намоянд.', { indent: { left: 720 } }),
    ...fig(6, 'Панели маъмурият: Идоракунии ҳуҷҷатҳо ва пойгоҳи дониш'),

    body('Барои назорати техникии система, қисмати мушоҳидаи сабтҳо (logs) ва танзимот пешбинӣ шудааст. Расми 7 интерфейси сабтҳои системавиро инъикос мекунад, ки дар он администратор метавонад пайгирии амалиётҳо, хатогиҳо ва ҳолати умумии хидматрасониро дар вақти воқеӣ назорат кунад.', { indent: { left: 720 } }),
    ...fig(7, 'Панели маъмурият: Мушоҳидаи сабтҳои системавӣ (Logs)'),

    // 8. Results
    pb(),
    h1('БОБИ 7. НАТИҶАҲО ВА ТАҲЛИЛИ САНҶИШҲО'),
    ...paras(C.RESULTS),
    blank(),
    caption('Ҷадвали 2. Натиҷаҳои умумии санҷишҳо.'),
    resultsTable(),
    body('Манбаъ: таҳия кардаи муаллиф.', { italic: true }),

    // 9. Conclusion
    pb(),
    h1('ХУЛОСА'),
    ...paras(C.CONCLUSION),

    // 10. References
    pb(),
    h1('ФЕҲРИСТИ АДАБИЁТ'),
    blank(),
    ...C.REFS.map(r => refItem(r)),
];

// ─── BUILD + WRITE ────────────────────────────────────────────────────────────
const doc = new Document({
    styles: {
        default: { document: { run: { font: FONT, size: FS_BODY } } },
        paragraphStyles: [
            {
                id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true,
                run: { size: FS_HEAD, bold: true, font: FONT, color: '000000', allCaps: true },
                paragraph: { alignment: AlignmentType.CENTER, spacing: { before: 360, after: 180, line: 360 }, outlineLevel: 0 }
            },
            {
                id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true,
                run: { size: FS_HEAD, bold: true, font: FONT, color: '000000' },
                paragraph: { spacing: { before: 300, after: 120, line: 360 }, outlineLevel: 1 }
            },
        ]
    },
    numbering: {
        config: [{
            reference: 'dashes',
            levels: [{
                level: 0, format: LevelFormat.BULLET, text: '\u2013', alignment: AlignmentType.LEFT,
                style: { paragraph: { indent: { left: 720, hanging: 360 }, spacing: { line: 360 } } }
            }]
        }]
    },
    sections: [{
        properties: { page: { size: PAGE_SIZE, margin: MARGIN } },
        headers: {
            default: new Header({
                children: [
                    new Paragraph({
                        alignment: AlignmentType.RIGHT,
                        children: [
                            new TextRun({ text: 'AndozAI  |  ', font: FONT, size: 24 }),
                            new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 24 }),
                        ]
                    })
                ]
            })
        },
        children,
    }]
});

Packer.toBuffer(doc).then(buf => {
    const out = 'andozai_ilmi.docx';
    fs.writeFileSync(out, buf);
    const kb = (buf.length / 1024).toFixed(1);
    console.log(`✅  ${out}  (${kb} KB)`);
});
