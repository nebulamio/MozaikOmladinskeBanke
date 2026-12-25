/** Članci i kategorije: administracija, stranica članka i blok „Kategorije i članci“. */
export const articles = {
  status: {
    draft: "Nacrt",
    published: "Objavljeno",
    archived: "Arhivirano",
  },
  field: {
    title: "Naslov članka",
    name: "Naziv kategorije",
    slug: "Adresa stranice",
    categorySlug: "Adresa kategorije",
    shortDescription: "Kratki opis",
    description: "Opis",
    image: "Naslovna fotografija",
    status: "Status",
    categories: "Kategorije",
    category: "Kategorija",
    icon: "Ikona",
    sortOrder: "Redoslijed",
    createdAt: "Kreirano",
    operations: "Radnje",
  },
  filter: {
    articleSearch: "Naslov ili adresa članka",
    categorySearch: "Naziv ili adresa kategorije",
    allStatuses: "Svi statusi",
    allCategories: "Sve kategorije",
  },
  button: {
    createArticle: "Novi članak",
    createCategory: "Nova kategorija",
    edit: "Uredi: {{title}}",
    open: "Stranica članka u novoj kartici: {{title}}",
    delete: "Obriši: {{title}}",
  },
  form: {
    noCategories: "Još nema nijedne kategorije. Dodaje se na ekranu „Kategorije članaka“.",
    sortOrderHint: "Manji broj ide prvi.",
  },
  deleteArticle: {
    title: "Brisanje članka",
    text: "Da li sigurno želiš obrisati članak „{{title}}“? Ova radnja se ne može poništiti.",
    confirm: "Obriši",
  },
  deleteCategory: {
    title: "Brisanje kategorije",
    text: "Da li sigurno želiš obrisati kategoriju „{{title}}“? Članci iz nje ostaju. Ova radnja se ne može poništiti.",
    confirm: "Obriši",
  },
  articleDone: {
    created: "Članak „{{title}}“ je kreiran.",
    updated: "Članak „{{title}}“ je sačuvan.",
    deleted: "Članak „{{title}}“ je obrisan.",
  },
  categoryDone: {
    created: "Kategorija „{{title}}“ je kreirana.",
    updated: "Kategorija „{{title}}“ je sačuvana.",
    deleted: "Kategorija „{{title}}“ je obrisana.",
  },
  page: {
    unpublished: "Članak nije objavljen (status: {{status}}). Posjetioci ga vide tek kad mu se status promijeni u „Objavljeno“.",
    empty: "Sadržaj članka još nije objavljen.",
    emptyForEditor: "Članak još nema sadržaj. Klikni „Uredi stranicu“ i dodaj blokove.",
  },
  block: {
    categories: "Kategorije",
    readMore: "Pročitaj više",
    noCategories: "Nema objavljenih kategorija.",
    noArticles: "Nema članaka u ovoj kategoriji.",
  },
};
