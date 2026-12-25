import type { articles as bs } from "../bs/articles";

export const articles: typeof bs = {
  status: {
    draft: "Draft",
    published: "Published",
    archived: "Archived",
  },
  field: {
    title: "Article title",
    name: "Category name",
    slug: "Page address",
    categorySlug: "Category address",
    shortDescription: "Short description",
    description: "Description",
    image: "Cover photo",
    status: "Status",
    categories: "Categories",
    category: "Category",
    icon: "Icon",
    sortOrder: "Order",
    createdAt: "Created",
    operations: "Actions",
  },
  filter: {
    articleSearch: "Article title or address",
    categorySearch: "Category name or address",
    allStatuses: "All statuses",
    allCategories: "All categories",
  },
  button: {
    createArticle: "New article",
    createCategory: "New category",
    edit: "Edit: {{title}}",
    open: "Article page in a new tab: {{title}}",
    delete: "Delete: {{title}}",
  },
  form: {
    noCategories: "There are no categories yet. Add them on the “Article categories” screen.",
    sortOrderHint: "The lower number comes first.",
  },
  deleteArticle: {
    title: "Delete article",
    text: "Are you sure you want to delete the article “{{title}}”? This can't be undone.",
    confirm: "Delete",
  },
  deleteCategory: {
    title: "Delete category",
    text: "Are you sure you want to delete the category “{{title}}”? Its articles stay. This can't be undone.",
    confirm: "Delete",
  },
  articleDone: {
    created: "The article “{{title}}” has been created.",
    updated: "The article “{{title}}” has been saved.",
    deleted: "The article “{{title}}” has been deleted.",
  },
  categoryDone: {
    created: "The category “{{title}}” has been created.",
    updated: "The category “{{title}}” has been saved.",
    deleted: "The category “{{title}}” has been deleted.",
  },
  page: {
    unpublished: "The article is not published (status: {{status}}). Visitors will see it once its status is changed to “Published”.",
    empty: "The article content has not been published yet.",
    emptyForEditor: "The article has no content yet. Click “Edit page” and add blocks.",
  },
  block: {
    categories: "Categories",
    readMore: "Read more",
    noCategories: "There are no published categories.",
    noArticles: "There are no articles in this category.",
  },
};
