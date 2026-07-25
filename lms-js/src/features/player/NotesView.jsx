/** Renders structured lecture notes (block model) as readable prose. */
export function NotesView({ blocks }) {
  return (
    <article className="max-w-prose">
      {blocks.map((block, i) => {
        if (block.type === "h") {
          return <h2 key={i} className="font-display text-2xl font-semibold tracking-tight text-foreground">{block.text}</h2>;
        }
        if (block.type === "h2") {
          return <h3 key={i} className="mt-6 text-lg font-semibold tracking-tight text-foreground">{block.text}</h3>;
        }
        if (block.type === "ul") {
          return (
            <ul key={i} className="mt-3 space-y-2">
              {block.items.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-[15px] leading-relaxed text-muted-foreground">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-gold" /> {item}
                </li>
              ))}
            </ul>
          );
        }
        return <p key={i} className="mt-3 text-[15px] leading-relaxed text-muted-foreground">{block.text}</p>;
      })}
    </article>
  );
}
