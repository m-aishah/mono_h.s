import { SLANT, clamp01 } from "./timeline";

const FIRST_TAG_AT = 11.24;
const TAG_DELAY = 0.24;
const TAG_LENGTH = 0.42;
const STRING_X = 44;

type TagNode = {
  group: SVGGElement;
  index: number;
  pivot: number;
};

export class HangingTags {
  private readonly tags: TagNode[];
  private drawnHeight = 0;
  private tagHeight = 0;
  private gap = 0;

  constructor(private readonly svg: SVGSVGElement) {
    this.tags = [...svg.querySelectorAll<SVGGElement>("[data-tag]")].map(
      (group) => ({ group, index: Number(group.dataset.tag), pivot: 0 }),
    );
  }

  update(progress: number, time: number) {
    if (!this.svg.clientWidth) return;
    this.layout();
    for (const { group, index, pivot } of this.tags) {
      const shown = clamp01(
        (progress - FIRST_TAG_AT - index * TAG_DELAY) / TAG_LENGTH,
      );
      const eased = 1 - Math.pow(1 - shown, 3);
      const drop = (index ? this.tagHeight + this.gap : 26) * (1 - eased);
      const swing =
        0.55 * Math.sin(time * 0.9 - index * 0.7) +
        2.2 * Math.sin(shown * 9) * (1 - shown);
      group.style.visibility = shown > 0.01 ? "visible" : "hidden";
      group.style.opacity = index ? "1" : clamp01(shown * 2.4).toFixed(3);
      group.setAttribute(
        "transform",
        `translate(0 ${(-drop).toFixed(1)}) rotate(${swing.toFixed(3)} ${STRING_X} ${pivot})`,
      );
    }
  }

  private layout() {
    const available = (390 * this.svg.clientHeight) / this.svg.clientWidth;
    const height = Math.round(Math.max(312, Math.min(436, available)));
    if (height === this.drawnHeight) return;
    this.drawnHeight = height;
    this.gap = height < 380 ? 22 : 34;
    this.tagHeight = Math.min(108, (height - 12 - 3 * this.gap) / 3);
    this.svg.setAttribute("viewBox", `0 0 390 ${height}`);
    this.tags.forEach((tag) => this.drawTag(tag));
  }

  private drawTag(tag: TagNode) {
    const { group, index } = tag;
    const { gap, tagHeight } = this;
    const top = 2 + gap + index * (tagHeight + gap);
    const set = (name: string, attributes: Record<string, string | number>) => {
      const element = group.querySelector(`[data-part="${name}"]`);
      for (const [key, value] of Object.entries(attributes)) {
        element?.setAttribute(key, String(value));
      }
    };

    const shape = (inset: number) => {
      const start = top + inset;
      const end = top + tagHeight - inset;
      const right = (y: number) =>
        (369 - SLANT * tagHeight + SLANT * (y - top) - inset * 1.06).toFixed(1);
      const left = 21 + inset;
      return `M${left} ${start}L${right(start)} ${start}L${right(end)} ${end}L${left} ${end}Z`;
    };

    const eyelet = top + 15;
    tag.pivot = index ? top - gap - 9 : 2;
    const { pivot } = tag;
    set("card", { d: shape(0) });
    set("stitch", { d: shape(8) });
    set("eyelet", { cy: eyelet });
    set("string", {
      d:
        `M44 ${eyelet}C36 ${eyelet - 18} 40 ${pivot + 14} 44 ${pivot}` +
        `C48 ${pivot + 14} 52 ${eyelet - 18} 44 ${eyelet}`,
    });
    set("content", {
      transform: `translate(66 ${(top + tagHeight / 2).toFixed(1)}) scale(${Math.min(1, tagHeight / 100).toFixed(3)})`,
    });
  }
}
