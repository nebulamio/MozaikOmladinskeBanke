import { ErrorKey } from "@shared/constants/errorKeys.const";
import { AppError } from "../../errors/AppError";
import { HTTP_STATUS } from "../../errors/httpStatus.const";

export const articleNotFound = () =>
  new AppError("Article not found", HTTP_STATUS.NOT_FOUND, ErrorKey.ARTICLE.NOT_FOUND);

export const articleSlugTaken = () =>
  new AppError("Article slug is already taken", HTTP_STATUS.CONFLICT, ErrorKey.ARTICLE.SLUG_TAKEN);

export const articleVersionConflict = () =>
  new AppError("Article was changed by someone else", HTTP_STATUS.CONFLICT, ErrorKey.ARTICLE.VERSION_CONFLICT);

export const articleCategoryUnavailable = () =>
  new AppError("Chosen category no longer exists", HTTP_STATUS.CONFLICT, ErrorKey.ARTICLE.CATEGORY_UNAVAILABLE);

export const articlePageVersionConflict = () =>
  new AppError("Article page was changed by someone else", HTTP_STATUS.CONFLICT, ErrorKey.PUBLIC_PAGE.VERSION_CONFLICT);

export const articlePageUnreadable = () =>
  new AppError("Saved article page content is unreadable", HTTP_STATUS.CONFLICT, ErrorKey.PUBLIC_PAGE.CONTENT_UNREADABLE);

export const categoryNotFound = () =>
  new AppError("Article category not found", HTTP_STATUS.NOT_FOUND, ErrorKey.ARTICLE_CATEGORY.NOT_FOUND);

export const categoryNameTaken = () =>
  new AppError("Article category name is already taken", HTTP_STATUS.CONFLICT, ErrorKey.ARTICLE_CATEGORY.NAME_TAKEN);

export const categorySlugTaken = () =>
  new AppError("Article category slug is already taken", HTTP_STATUS.CONFLICT, ErrorKey.ARTICLE_CATEGORY.SLUG_TAKEN);

export const categoryVersionConflict = () =>
  new AppError("Article category was changed by someone else", HTTP_STATUS.CONFLICT, ErrorKey.ARTICLE_CATEGORY.VERSION_CONFLICT);
