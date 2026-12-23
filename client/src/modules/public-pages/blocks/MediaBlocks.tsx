import { useTranslation } from "react-i18next";
import { IMAGE_POSITION, YOUTUBE_EMBED_ORIGIN, type VideoSize } from "@shared/constants/pageBlock.const";
import { parseYoutubeUrl, videoUrlSchema } from "@shared/validation/contentLink";
import type { BlockData } from "@shared/validation/pageBlock.schema";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { PageImageView } from "../content/PageImageView";
import { EditableText } from "../editor/EditableText";
import { EditorInput } from "../editor/EditorInput";
import { EDITOR_BOX_STYLE } from "../editor/editorStyles";
import { ImagePicker } from "../editor/ImagePicker";
import { useIsEditing, usePageValue } from "../editor/PageContentContext";
import { SettingSwitch } from "../editor/SettingSwitch";
import type { BlockViewProps } from "./blockViews";

export function ImageBlock({ name }: BlockViewProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const isEditing = useIsEditing();
  const { image, alt, isDecorative } = usePageValue<BlockData["image"]>(name);
  return (
    <figure className="space-y-2">
      {image && (
        <PageImageView image={image} alt={isDecorative ? "" : alt} className="mx-auto h-auto max-w-full rounded-panel" />
      )}
      {isEditing && (
        <div className={`space-y-3 ${EDITOR_BOX_STYLE}`}>
          <ImagePicker name={`${name}.image`} />
          <SettingSwitch name={`${name}.isDecorative`} setting="isDecorative" />
          {!isDecorative && <EditorInput name={`${name}.alt`} label={t("field.imageAlt")} />}
        </div>
      )}
      <EditableText
        name={`${name}.caption`}
        as="p"
        label={t("field.imageCaption")}
        isOptional
        className="text-center text-hint text-muted"
      />
    </figure>
  );
}

export function VideoBlock({ name }: BlockViewProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const isEditing = useIsEditing();
  const { url, title, isAutoplay } = usePageValue<BlockData["video"]>(name);
  const isReady = videoUrlSchema.safeParse(url).success;
  return (
    <div className="space-y-2">
      <VideoTitle name={name} />
      {isEditing && (
        <div className={EDITOR_BOX_STYLE}>
          <EditorInput name={`${name}.url`} label={t("field.videoUrl")} placeholder="https://" />
        </div>
      )}
      {isReady && (
        <video
          src={url}
          controls
          // Browser sam pušta samo video bez zvuka; u uređivanju bi smetao.
          autoPlay={isAutoplay && !isEditing}
          muted={isAutoplay}
          playsInline
          preload="metadata"
          aria-label={title || t("block.video.name")}
          className="max-h-[32rem] w-full rounded-panel bg-ink"
        />
      )}
    </div>
  );
}

const VIDEO_WIDTH: Record<VideoSize, string> = { small: "max-w-md", medium: "max-w-page", large: "max-w-full" };

export function YoutubeBlock({ name }: BlockViewProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const isEditing = useIsEditing();
  const { url, title, isAutoplay, size } = usePageValue<BlockData["youtube"]>(name);
  const video = parseYoutubeUrl(url);
  const autoplay = isAutoplay && !isEditing ? "?autoplay=1&mute=1" : "";
  return (
    <div className="space-y-2">
      <VideoTitle name={name} />
      {isEditing && (
        <div className={EDITOR_BOX_STYLE}>
          <EditorInput name={`${name}.url`} label={t("field.youtubeUrl")} placeholder="https://www.youtube.com/watch?v=" />
        </div>
      )}
      {video && (
        <iframe
          src={`${YOUTUBE_EMBED_ORIGIN}/embed/${video.videoId}${autoplay}`}
          title={title || t("block.youtube.name")}
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
          loading="lazy"
          // YouTube odbija prikaz ako ne zna s koje je stranice.
          referrerPolicy="strict-origin-when-cross-origin"
          className={`mx-auto w-full rounded-panel ${video.isVertical ? "aspect-9/16 max-w-xs" : `aspect-video ${VIDEO_WIDTH[size]}`}`}
        />
      )}
    </div>
  );
}

function VideoTitle({ name }: BlockViewProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  return (
    <EditableText name={`${name}.title`} as="p" label={t("field.videoTitle")} isOptional className="font-semibold" />
  );
}

export function TestimonialBlock({ name }: BlockViewProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const isEditing = useIsEditing();
  const { image, imagePosition } = usePageValue<BlockData["testimonial"]>(name);
  const hasImage = imagePosition !== IMAGE_POSITION.NONE;
  return (
    <figure
      className={`flex flex-col items-center gap-5 rounded-panel border-l-4 border-accent bg-card p-5 shadow-panel ${imagePosition === IMAGE_POSITION.RIGHT ? "md:flex-row-reverse" : "md:flex-row"}`}
    >
      {hasImage && (image || isEditing) && (
        <div className="shrink-0 space-y-2">
          {/* Ime osobe stoji uz citat, pa je slika ukras. */}
          {image && <PageImageView image={image} alt="" className="mx-auto size-32 rounded-panel object-cover md:size-40" />}
          {isEditing && <ImagePicker name={`${name}.image`} />}
        </div>
      )}
      <div className="w-full min-w-0 flex-1 space-y-3">
        <blockquote>
          <EditableText name={`${name}.quote`} as="p" label={t("field.quote")} className="text-lg italic" />
        </blockquote>
        <figcaption>
          <EditableText
            name={`${name}.author`}
            as="p"
            label={t("field.quoteAuthor")}
            isOptional
            className="font-semibold text-muted"
          />
        </figcaption>
      </div>
    </figure>
  );
}
