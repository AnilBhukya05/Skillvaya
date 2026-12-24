export default function TopicNotes({ guide, part = "all" }) {
  if (!guide) return null;

  const sections = [
    { id: "concept", heading: "Understanding the concept", content: guide.concept },
    { id: "example", heading: "Example in practice", content: guide.example },
    { id: "mistake", heading: "Common mistake to avoid", content: guide.mistake },
  ];

  return (
    <>
      {sections
        .filter((section) => (part === "all" || section.id === part) && section.content)
        .map(({ id, heading, content }) => (
          <section
            key={id}
            className={id === "mistake" ? "border-l-2 border-brand/40 pl-4 py-1" : ""}
          >
            <h3 className="mb-2 text-lg font-bold leading-snug text-ink">
              {heading}
            </h3>
            <p className="whitespace-pre-line break-words text-sm leading-[1.9] text-muted sm:text-[15px]">
              {content}
            </p>
          </section>
        ))}
    </>
  );
}
