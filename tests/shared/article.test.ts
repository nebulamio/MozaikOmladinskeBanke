import assert from "node:assert/strict";
import { test } from "node:test";
import { ARTICLE_CATEGORY_SORT_ORDER, ARTICLE_STATUS } from "../../shared/constants/article.const";
import { ErrorKey } from "../../shared/constants/errorKeys.const";
import { BLOCK_TYPE } from "../../shared/constants/pageBlock.const";
import { articleCategorySchema, articleSchema } from "../../shared/validation/article.schema";
import { dashedSlug } from "../../shared/text/slug";
import { pageBlockSchema } from "../../shared/validation/pageBlock.schema";

const ARTICLE = {
  title: "Naši prvi grantovi",
  slug: "nasi-prvi-grantovi",
  shortDescription: "",
  status: ARTICLE_STATUS.DRAFT,
  image: null,
  categoryIds: [],
};
const CATEGORY = {
  name: "Vještine",
  slug: "vjestine",
  description: "",
  icon: "",
  sortOrder: "",
  status: ARTICLE_STATUS.DRAFT,
};

const messagesOf = (result: { error?: { issues: { message: string }[] } }) => result.error?.issues.map(({ message }) => message);

test("članku trebaju samo naslov, adresa i status; prazan opis je null", () => {
  assert.equal(articleSchema.parse(ARTICLE).shortDescription, null);
  assert.deepEqual(messagesOf(articleSchema.safeParse({ ...ARTICLE, title: "  " })), [ErrorKey.VALIDATION.ARTICLE_TITLE_REQUIRED]);
  assert.equal(messagesOf(articleSchema.safeParse({ ...ARTICLE, slug: "" }))?.[0], ErrorKey.VALIDATION.SLUG_REQUIRED);
  assert.deepEqual(messagesOf(articleSchema.safeParse({ ...ARTICLE, slug: "Naši članci" })), [ErrorKey.VALIDATION.SLUG_INVALID]);
});

test("ista kategorija se upisuje jednom", () => {
  assert.deepEqual(articleSchema.parse({ ...ARTICLE, categoryIds: [2, 1, 2] }).categoryIds, [2, 1]);
});

test("prazan redoslijed je zadani, a negativan je dozvoljen", () => {
  const parsed = articleCategorySchema.parse(CATEGORY);
  assert.equal(parsed.sortOrder, ARTICLE_CATEGORY_SORT_ORDER.DEFAULT);
  assert.equal(parsed.icon, null);
  assert.equal(articleCategorySchema.parse({ ...CATEGORY, sortOrder: "-5" }).sortOrder, -5);
});

test("redoslijed je cijeli broj u granicama", () => {
  for (const sortOrder of ["prvi", "1,5", String(ARTICLE_CATEGORY_SORT_ORDER.MAX + 1), String(ARTICLE_CATEGORY_SORT_ORDER.MIN - 1)]) {
    const result = articleCategorySchema.safeParse({ ...CATEGORY, sortOrder });
    assert.deepEqual(messagesOf(result), [ErrorKey.VALIDATION.ARTICLE_SORT_ORDER_INVALID], sortOrder);
  }
});

const BLOCK_BASE = { isHidden: false, spacing: "md" };
const articlesBlock = (chipColor: string) => ({
  ...BLOCK_BASE,
  id: "clanci",
  type: BLOCK_TYPE.ARTICLES,
  data: { title: "", chipColor, linkColor: "#2563eb" },
});

test("blok „Kategorije i članci“ prima samo boju u ispravnom obliku", () => {
  assert.equal(pageBlockSchema.safeParse(articlesBlock("#2563eb")).success, true);
  assert.equal(pageBlockSchema.safeParse(articlesBlock("plava")).success, false);
});

test("adresa članka: interpunkcija postaje crtica, a kvačice i strana slova osnovna", () => {
  assert.equal(dashedSlug("Mladi/Zajednica – Kafić é"), "mladi-zajednica-kafic-e");
  assert.equal(dashedSlug(" Đački   parlament! "), "dacki-parlament");
  assert.equal(dashedSlug("!!!"), "");
});
