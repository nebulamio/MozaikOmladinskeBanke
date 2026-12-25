import { createRequire } from "node:module";
import PDFDocument from "pdfkit";
import { APP_NAME } from "@shared/constants/app.const";
import { DEFAULT_LOCALE, LOCALES, type Locale } from "@shared/constants/locale.const";
import { toAppTime } from "@shared/time/appTime";

/** Font mora biti u fajlu: ugrađeni PDF fontovi nemaju č, ć, š, ž ni đ. */
const resolveFont = createRequire(import.meta.url).resolve;
const FONT = {
  REGULAR: resolveFont("@expo-google-fonts/inter/400Regular/Inter_400Regular.ttf"),
  BOLD: resolveFont("@expo-google-fonts/inter/700Bold/Inter_700Bold.ttf"),
} as const;

const TEXTS: Record<Locale, { noAnswer: string; page: (page: number, count: number) => string; made: string }> = {
  [LOCALES.BS]: { noAnswer: "Bez odgovora", page: (page, count) => `Stranica ${page} od ${count}`, made: "Preuzeto" },
  [LOCALES.EN]: { noAnswer: "No answer", page: (page, count) => `Page ${page} of ${count}`, made: "Downloaded" },
};
const { noAnswer: NO_ANSWER, page: pageLabel, made: MADE } = TEXTS[DEFAULT_LOCALE];

const COLOR = { TEXT: "#1f2937", MUTED: "#6b7280", LINE: "#d1d5db" } as const;
const SIZE = { TITLE: 16, SECTION: 12, TEXT: 10, FOOTER: 8 } as const;
const MARGIN = 48;
const LABEL_WIDTH = 150;
const ANSWER_INDENT = 16;
const FOOTER_TOP_GAP = 20;
/** Pitanje ne smije ostati samo na dnu stranice: traži mjesto bar za sebe i prvi red odgovora. */
const MIN_ANSWER_SPACE = 60;

type Doc = PDFKit.PDFDocument;

interface ResponseDocument {
  /** Vrsta dokumenta, u zaglavlju i podnožju. */
  kind: string;
  title: string;
  details: { label: string; value: string }[];
  answersTitle: string;
  answers: { question: string; answer: string | null; note: string | null }[];
}

const contentWidth = (doc: Doc) => doc.page.width - 2 * MARGIN;

function ensureSpace(doc: Doc, height: number): void {
  if (doc.y + height > doc.page.height - doc.page.margins.bottom) doc.addPage();
}

function drawLine(doc: Doc): void {
  doc
    .moveTo(MARGIN, doc.y)
    .lineTo(MARGIN + contentWidth(doc), doc.y)
    .strokeColor(COLOR.LINE)
    .lineWidth(1)
    .stroke();
  doc.y += 8;
}

function writeHeader(doc: Doc, { kind, title }: ResponseDocument): void {
  const top = doc.y;
  doc.font(FONT.BOLD).fontSize(SIZE.TEXT).fillColor(COLOR.TEXT).text(APP_NAME, MARGIN, top);
  doc.font(FONT.REGULAR).fillColor(COLOR.MUTED).text(kind, MARGIN, top, { width: contentWidth(doc), align: "right" });
  doc.moveDown(0.5);
  drawLine(doc);
  doc.font(FONT.BOLD).fontSize(SIZE.TITLE).fillColor(COLOR.TEXT).text(title, MARGIN, doc.y, { width: contentWidth(doc) });
  doc.moveDown(0.5);
}

/** Naziv lijevo, vrijednost desno; red je visok koliko viša od te dvije. */
function writeDetails(doc: Doc, { details }: ResponseDocument): void {
  const valueWidth = contentWidth(doc) - LABEL_WIDTH;
  doc.fontSize(SIZE.TEXT);
  for (const { label, value } of details) {
    const height = doc.font(FONT.REGULAR).heightOfString(value, { width: valueWidth });
    ensureSpace(doc, height);
    const top = doc.y;
    doc.fillColor(COLOR.MUTED).text(label, MARGIN, top, { width: LABEL_WIDTH });
    const labelBottom = doc.y;
    doc.fillColor(COLOR.TEXT).text(value, MARGIN + LABEL_WIDTH, top, { width: valueWidth });
    doc.y = Math.max(labelBottom, doc.y) + 4;
  }
}

function writeAnswers(doc: Doc, { answersTitle, answers }: ResponseDocument): void {
  doc.moveDown(1);
  doc.font(FONT.BOLD).fontSize(SIZE.SECTION).fillColor(COLOR.TEXT);
  doc.text(`${answersTitle} (${answers.length})`, MARGIN, doc.y);
  doc.moveDown(0.3);
  drawLine(doc);
  const answerOptions = { width: contentWidth(doc) - ANSWER_INDENT };
  answers.forEach(({ question, answer, note }, index) => {
    ensureSpace(doc, MIN_ANSWER_SPACE);
    doc.font(FONT.BOLD).fontSize(SIZE.TEXT).fillColor(COLOR.TEXT);
    doc.text(`${index + 1}. ${question}`, MARGIN, doc.y, { width: contentWidth(doc) });
    doc.font(FONT.REGULAR).fillColor(answer === null ? COLOR.MUTED : COLOR.TEXT);
    // Dug odgovor sam prelazi na novu stranicu.
    doc.text(answer ?? NO_ANSWER, MARGIN + ANSWER_INDENT, doc.y + 2, answerOptions);
    if (note !== null) doc.fillColor(COLOR.MUTED).text(note, MARGIN + ANSWER_INDENT, doc.y, answerOptions);
    doc.y += 8;
  });
}

/** Na kraju, kad je poznat broj stranica. */
function writeFooters(doc: Doc, { kind }: ResponseDocument): void {
  const [date = "", time] = toAppTime(new Date()).split("T");
  const note = `${APP_NAME} | ${kind} | ${MADE} ${date.split("-").reverse().join(".")}. ${time}`;
  const { count } = doc.bufferedPageRange();
  for (let index = 0; index < count; index += 1) {
    doc.switchToPage(index);
    // Tekst ispod donje margine bi inače otvorio novu stranicu.
    doc.page.margins.bottom = 0;
    const top = doc.page.height - MARGIN + FOOTER_TOP_GAP - SIZE.FOOTER;
    const options = { width: contentWidth(doc), lineBreak: false };
    doc.font(FONT.REGULAR).fontSize(SIZE.FOOTER).fillColor(COLOR.MUTED);
    doc.text(note, MARGIN, top, options);
    doc.text(pageLabel(index + 1, count), MARGIN, top, { ...options, align: "right" });
  }
}

/** Jedan popunjen obrazac kao PDF: podaci o osobi i svi odgovori. */
export function renderResponsePdf(document: ResponseDocument): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      margin: MARGIN,
      bufferPages: true,
      font: FONT.REGULAR,
      info: { Title: document.title, Author: APP_NAME },
    });
    const chunks: Buffer[] = [];
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
    writeHeader(doc, document);
    writeDetails(doc, document);
    writeAnswers(doc, document);
    writeFooters(doc, document);
    doc.end();
  });
}
