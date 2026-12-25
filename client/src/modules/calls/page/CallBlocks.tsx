import { BLOCK_TYPE, type BlockType } from "@shared/constants/pageBlock.const";
import { BLOCK_VIEW, SPACING_STYLE } from "../../public-pages/blocks/blockViews";
import { BlockZone } from "../../public-pages/blocks/BlockZone";
import { HeadingSection } from "../../public-pages/content/HeadingLevel";
import { useIsEditing } from "../../public-pages/editor/PageContentContext";
import { BAND_STYLE, BAND_TONE_STYLE, SECTION_TITLE_STYLE, SPLIT_STYLE } from "./callPageStyles";
import { groupBlocks, type BlockSection, type PlacedBlock } from "./groupBlocks";
import { SectionDots } from "./SectionDots";
import { useCallPageValue } from "./useCallPageValue";

const BLOCKS_NAME = "blocks";

/** Blokovi čiji je naslov odmah ispod naslova cjeline; naslovi u ostalim blokovima (kartice, koraci) su nivo niže od njega. */
const SECTION_LEVEL_BLOCKS: ReadonlySet<BlockType> = new Set([BLOCK_TYPE.SUBHEADING, BLOCK_TYPE.TEXT]);

/** Sadržaj koji dodaje osoba s pravom uređivanja: u uređivanju spisak blokova, u pregledu cjeline s naslovom lijevo. */
export function CallBlocks() {
  return useIsEditing() ? (
    <div className={`${BAND_STYLE} ${BAND_TONE_STYLE[0]}`}>
      <BlockZone name={BLOCKS_NAME} />
    </div>
  ) : (
    <BlockSections />
  );
}

function BlockSections() {
  const sections = groupBlocks(useCallPageValue(BLOCKS_NAME));
  return sections.map((section, number) => (
    <section key={section.id} className={`${BAND_STYLE} ${BAND_TONE_STYLE[number % BAND_TONE_STYLE.length]}`}>
      <SectionContent section={section} number={number} />
    </section>
  ));
}

function SectionContent({ section: { heading, body }, number }: { section: BlockSection; number: number }) {
  // Blokovi prije prvog naslova idu preko cijele širine.
  if (!heading) return <SectionBody blocks={body} />;
  return (
    <div className={SPLIT_STYLE}>
      <div className="min-w-0">
        <SectionDots offset={number} />
        {/* Naslov cjeline je uvijek lijevo i odmah ispod naslova poziva; poravnanje i razmak tog bloka se ovdje ne primjenjuju. */}
        <h2 id={heading.id} className={`wrap-anywhere ${SECTION_TITLE_STYLE}`}>
          {heading.data.text}
        </h2>
      </div>
      <SectionBody blocks={body} isContained />
    </div>
  );
}

interface SectionBodyProps {
  blocks: PlacedBlock[];
  /** Uz naslov cjeline: sadržaj je u desnoj koloni i ispod naslova. */
  isContained?: boolean;
}

function SectionBody({ blocks, isContained = false }: SectionBodyProps) {
  return (
    <div className="min-w-0 space-y-4">
      {blocks.map((placed) => {
        const view = <BlockView key={placed.block.id} {...placed} isContained={isContained} />;
        const isSectionLevel = !isContained || SECTION_LEVEL_BLOCKS.has(placed.block.type);
        return isSectionLevel ? view : <HeadingSection key={placed.block.id}>{view}</HeadingSection>;
      })}
    </div>
  );
}

/** Jedan blok u pregledu, isti kao u `BlockZone`; `id` je sidro na koje vode dugmad. */
function BlockView({ block: { id, type, spacing }, index, isContained }: PlacedBlock & { isContained?: boolean }) {
  const View = BLOCK_VIEW[type];
  return (
    <div id={id} className={SPACING_STYLE[spacing]}>
      <View name={`${BLOCKS_NAME}.${index}.data`} isContained={isContained} />
    </div>
  );
}
