import { HardDrive, ShieldCheck, FlaskConical, Brain, FileSearch, Scale, BookMarked } from "lucide-react";
import { categoryById } from "@/data/seed";
import { cn } from "@/components/ui/utils";

const ICONS = { HardDrive, ShieldCheck, FlaskConical, Brain, FileSearch, Scale };

/**
 * Course art. If the course has an `image` (or `thumbnailUrl`) it is shown;
 * otherwise a generated, on-brand navy card with a category glyph is used, so
 * the catalog always reads as one system even before images are uploaded.
 */
export function CourseThumb({ course, className, compact = false }) {
  const category = categoryById(course.categoryId);
  const Icon = ICONS[category?.icon] || BookMarked;
  const accent = category?.accent || "#1E3A5F";
  const image = course.image || course.thumbnailUrl;

  return (
    <div
      className={cn("relative overflow-hidden bg-grid", compact ? "aspect-[16/7]" : "aspect-[16/10]", className)}
      style={image ? undefined : { backgroundColor: "#12253b", backgroundImage: `linear-gradient(135deg, #16304e 0%, #0f1f34 100%)` }}
      aria-hidden="true"
    >
      {image ? (
        <>
          <img src={image} alt="" className="absolute inset-0 size-full object-cover" loading="lazy" />
          <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/20" />
        </>
      ) : (
        <Icon
          className="absolute -bottom-5 -right-4 opacity-[0.14]"
          style={{ color: "#ffffff" }}
          size={compact ? 96 : 148}
          strokeWidth={1}
        />
      )}

      <span className="absolute inset-x-0 top-0 h-0.5" style={{ background: accent }} />
      {/* Uploaded cover art (like the bottom title) already brands itself with
          a title/level badge at the top, so this category pill would sit
          directly on top of it. Only show it on the plain generated card. */}
      {!image && (
        <div className="absolute left-4 top-4 flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-md" style={{ backgroundColor: `${accent}22`, border: `1px solid ${accent}55` }}>
            <Icon size={16} className="text-white" />
          </span>
          <span className="text-[11px] font-medium uppercase tracking-wider text-white/80">{category?.name}</span>
        </div>
      )}
      {/* The uploaded cover art already brands itself with the course title, so
          the text overlay - needed for legibility on the plain generated card -
          would double up on a real photo. Only show it when there's no image. */}
      {!compact && !image && (
        <div className="absolute inset-x-4 bottom-4">
          <p className="font-display text-lg font-semibold leading-snug text-white line-clamp-2">{course.title}</p>
        </div>
      )}
    </div>
  );
}
