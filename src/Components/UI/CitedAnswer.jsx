/** Only verified source indexes link out. Model-generated URLs stay plain text. */
export default function CitedAnswer({ message }) {
  const { content, sources } = message;
  if (
    !sources?.length ||
    sources.some((source) => !/^https:\/\//i.test(source.url))
  )
    return content;
  const linkProps = {
    target: "_blank",
    rel: "noopener noreferrer",
    className: "underline text-violet-600 dark:text-violet-300 break-all",
  };
  return (
    <>
      {content.split(/(\[\d+\])/g).map((part, index) => {
        const source =
          /^\[\d+\]$/.test(part) && sources[Number(part.slice(1, -1)) - 1];
        return source ? (
          <a key={index} {...linkProps} href={source.url}>
            {part}
          </a>
        ) : (
          part
        );
      })}
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer">Sources ({sources.length})</summary>
        {sources.map((source, index) => (
          <article key={source.url} className="mt-3">
            <strong>
              [{index + 1}] {source.site} {source.published}
            </strong>
            <p>{source.title}</p>
            <a {...linkProps} href={source.url}>
              {source.url}
            </a>
            <blockquote>{source.evidence}</blockquote>
          </article>
        ))}
      </details>
    </>
  );
}
