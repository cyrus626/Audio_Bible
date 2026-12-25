import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

// One verse. The verse number goes inside the first piece of text,
// so it stays on the same line even when the verse starts with an indented poem line.
function Verse({ number, parts, notes, active, onSeek }) {
    const numberEl = (
        <sup className="mr-1 select-none font-sans text-xs font-bold text-muted-foreground">
            {onSeek ? (
                <button
                    type="button"
                    onClick={() => onSeek(number)}
                    title="Play from here"
                    aria-label={`Play from verse ${number}`}
                    className="rounded px-0.5 font-bold hover:bg-muted hover:text-primary"
                >
                    {number}
                </button>
            ) : (
                number
            )}
        </sup>
    )

    const isText = (p) =>
        typeof p === "string" || (p && "text" in p && !p.descriptive)
    const first = parts.findIndex(isText)

    return (
        <div
            id={`v-${number}`}
            className={cn(
                "-mx-2 mb-2 scroll-mt-4 rounded-md px-2 font-serif text-[1.125em] leading-relaxed transition-colors",
                active && "bg-accent"
            )}
        >
            {first === -1 && numberEl}
            {parts.map((part, i) => {
                if (typeof part === "string") {
                    return (
                        <span key={i}>
                            {i === first && numberEl}
                            {part}{" "}
                        </span>
                    )
                }

                if ("noteId" in part) {
                    const note = notes.find((n) => n.noteId === part.noteId)
                    return (
                        <sup
                            key={i}
                            title={note?.text ?? "Footnote"}
                            className="mr-1 cursor-help font-sans text-xs text-primary"
                        >
                            [{part.noteId + 1}]
                        </sup>
                    )
                }

                if (part.descriptive) {
                    return (
                        <span key={i} className="mb-1 block italic text-muted-foreground">
                            {part.text}
                        </span>
                    )
                }

                if ("text" in part) {
                    const indent = part.poem ? Math.min(part.poem, 3) : 0
                    return (
                        <span
                            key={i}
                            className={cn(
                                part.wordsOfJesus && "text-red-700 dark:text-red-400",
                                indent > 0 && "block",
                                indent === 1 && "pl-6",
                                indent === 2 && "pl-12",
                                indent === 3 && "pl-[4.5rem]"
                            )}
                        >
                            {i === first && numberEl}
                            {part.text}{" "}
                        </span>
                    )
                }

                return null
            })}
        </div>
    )
}

function Skeleton() {
    return (
        <div className="animate-pulse space-y-4" aria-label="Loading chapter">
            <div className="h-8 w-1/3 rounded bg-muted" />
            {Array.from({ length: 8 }, (_, i) => (
                <div key={i} className="space-y-2">
                    <div className="h-4 w-full rounded bg-muted" />
                    <div className="h-4 w-5/6 rounded bg-muted" />
                </div>
            ))}
        </div>
    )
}

export default function Reader({ data, loading, error, title, onGo, activeVerse, onSeek }) {
    if (loading) return <Skeleton />

    if (error) {
        return (
            <p role="alert" className="text-destructive">
                Could not load this chapter ({error}). It may not exist in this translation.
            </p>
        )
    }

    if (!data) return null

    const notes = data.chapter.footnotes ?? []

    return (
        <>
            <h2 className="mb-6 font-serif text-3xl font-semibold">{title}</h2>

            {data.chapter.content.map((item, i) => {
                if (item.type === "heading") {
                    return (
                        <h3 key={i} className="mb-2 mt-8 font-sans text-base font-semibold text-muted-foreground">
                            {item.content.join(" ")}
                        </h3>
                    )
                }
                if (item.type === "hebrew_subtitle") {
                    return (
                        <p key={i} className="mb-3 font-serif italic text-muted-foreground">
                            {item.content.map((p) => (typeof p === "string" ? p : p.text ?? "")).join(" ")}
                        </p>
                    )
                }
                if (item.type === "verse") {
                    return (
                        <Verse
                            key={i}
                            number={item.number}
                            parts={item.content}
                            notes={notes}
                            active={item.number === activeVerse}
                            onSeek={onSeek}
                        />
                    )
                }
                return null // line_break
            })}

            {notes.length > 0 && (
                <details className="mt-8 border-t pt-3 text-sm text-muted-foreground">
                    <summary className="cursor-pointer font-medium">Footnotes ({notes.length})</summary>
                    <ol className="mt-2 space-y-1">
                        {notes.map((n) => (
                            <li key={n.noteId}>
                                <span className="font-semibold">[{n.noteId + 1}]</span>{" "}
                                {n.reference ? `${n.reference.chapter}:${n.reference.verse} – ` : ""}
                                {n.text}
                            </li>
                        ))}
                    </ol>
                </details>
            )}

            <div className="mt-10 flex justify-between border-t pt-4">
                <Button
                    variant="outline"
                    disabled={!data.previousChapterApiLink}
                    onClick={() => onGo(data.previousChapterApiLink)}
                >
                    Previous
                </Button>
                <Button
                    variant="outline"
                    disabled={!data.nextChapterApiLink}
                    onClick={() => onGo(data.nextChapterApiLink)}
                >
                    Next
                </Button>
            </div>
        </>
    )
}