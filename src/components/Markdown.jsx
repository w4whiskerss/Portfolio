import { Fragment } from "react";

// A small, dependency-free renderer for the GFM-flavoured Markdown Modrinth
// uses in project descriptions. It handles the constructs our write-ups need
// plus tables, task lists, and Modrinth's <details> spoilers. Only safe link
// schemes are rendered, and arbitrary HTML is never injected.
const INLINE_PATTERN =
  /(?<code>`[^`]+`)|(?<image>!\[(?<alt>[^\]]*)\]\((?<imgUrl>[^)\s]+)(?:\s+"[^"]*")?\))|(?<link>\[(?<label>(?:\[[^\]]*\]|[^\]])+)\]\((?<url>[^)\s]+)(?:\s+"[^"]*")?\))|(?<strike>~~(?<strikeText>[^~]+)~~)|(?<strongStars>\*\*(?<strongStarsText>[^*]+)\*\*)|(?<strongUnder>__(?<strongUnderText>[^_]+)__)|(?<emStars>\*(?<emStarsText>[^*\n]+)\*)|(?<emUnder>\b_(?<emUnderText>[^_\n]+)_\b)|(?<autoLink><(?<autoUrl>https?:\/\/[^\s>]+)>)|(?<htmlBreak><br\s*\/?>)|(?<hardBreakSlash>\\\n)|(?<hardBreakSpaces> {2,}\n)/g;

const TABLE_SEPARATOR =
  /^\s*\|?\s*:?-{3,}:?\s*(?:\|\s*:?-{3,}:?\s*)+\|?\s*$/;

function safeUrl(value) {
  const url = String(value ?? "").trim();
  return /^(?:https?:\/\/|\/|#|mailto:)/i.test(url) ? url : null;
}

function renderInline(text, keyPrefix) {
  const source = String(text ?? "");
  const nodes = [];
  const pattern = new RegExp(INLINE_PATTERN.source, "g");
  let cursor = 0;
  let match;
  let index = 0;

  while ((match = pattern.exec(source))) {
    if (match.index > cursor) nodes.push(source.slice(cursor, match.index));

    const groups = match.groups ?? {};
    const key = `${keyPrefix}-i${index++}`;

    if (groups.code) {
      nodes.push(
        <code className="md-inline-code" key={key}>
          {groups.code.slice(1, -1)}
        </code>,
      );
    } else if (groups.image) {
      const src = safeUrl(groups.imgUrl);
      nodes.push(
        src ? (
          <img
            className="md-image"
            key={key}
            src={src}
            alt={groups.alt}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
          />
        ) : (
          <span key={key}>{groups.alt}</span>
        ),
      );
    } else if (groups.link) {
      const href = safeUrl(groups.url);
      const label = renderInline(groups.label, `${key}-label`);
      nodes.push(
        href ? (
          <a
            key={key}
            href={href}
            target={href.startsWith("http") ? "_blank" : undefined}
            rel={href.startsWith("http") ? "noopener noreferrer ugc nofollow" : undefined}
          >
            {label}
          </a>
        ) : (
          <Fragment key={key}>{label}</Fragment>
        ),
      );
    } else if (groups.strike) {
      nodes.push(
        <del key={key}>{renderInline(groups.strikeText, `${key}-text`)}</del>,
      );
    } else if (groups.strongStars || groups.strongUnder) {
      const value = groups.strongStarsText ?? groups.strongUnderText;
      nodes.push(<strong key={key}>{renderInline(value, `${key}-text`)}</strong>);
    } else if (groups.emStars || groups.emUnder) {
      const value = groups.emStarsText ?? groups.emUnderText;
      nodes.push(<em key={key}>{renderInline(value, `${key}-text`)}</em>);
    } else if (groups.autoLink) {
      nodes.push(
        <a
          key={key}
          href={groups.autoUrl}
          target="_blank"
          rel="noopener noreferrer ugc nofollow"
        >
          {groups.autoUrl}
        </a>,
      );
    } else {
      nodes.push(<br key={key} />);
    }

    cursor = pattern.lastIndex;
  }

  if (cursor < source.length) nodes.push(source.slice(cursor));
  return nodes;
}

function splitRow(line) {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

function columnAlign(cell) {
  const value = cell.trim();
  if (value.startsWith(":") && value.endsWith(":")) return "center";
  if (value.endsWith(":")) return "right";
  return "left";
}

function startsBlock(line, next) {
  const value = line.trim();
  if (value.startsWith("```")) return true;
  if (/^#{1,6}\s/.test(value)) return true;
  if (/^>/.test(value)) return true;
  if (/^<details(?:\s+open)?>$/i.test(value)) return true;
  if (/^(-{3,}|\*{3,}|_{3,})$/.test(value)) return true;
  if (/^(\s*)([-*+]|\d+[.)])\s+/.test(line)) return true;
  if (next && value.includes("|") && TABLE_SEPARATOR.test(next)) return true;
  return false;
}

function renderMarkdown(source, keyPrefix = "md") {
  const lines = String(source ?? "").replace(/\r\n?/g, "\n").split("\n");
  const blocks = [];
  let cursor = 0;
  let blockIndex = 0;

  while (cursor < lines.length) {
    const line = lines[cursor];
    const value = line.trim();
    const key = `${keyPrefix}-b${blockIndex++}`;

    if (!value) {
      cursor += 1;
      continue;
    }

    // Fenced code blocks, optionally labelled with a language like Modrinth.
    const fence = value.match(/^```\s*([^\s`]*)/);
    if (fence) {
      const code = [];
      cursor += 1;
      while (cursor < lines.length && !/^```\s*$/.test(lines[cursor].trim())) {
        code.push(lines[cursor]);
        cursor += 1;
      }
      cursor += 1;
      blocks.push(
        <pre key={key} className="md-code-block">
          <code className={fence[1] ? `language-${fence[1]}` : undefined}>
            {code.join("\n")}
          </code>
        </pre>,
      );
      continue;
    }

    // Modrinth spoilers are written with <details>/<summary> HTML.
    if (/^<details(?:\s+open)?>$/i.test(value)) {
      const inner = [];
      cursor += 1;
      while (cursor < lines.length && !/^<\/details>$/i.test(lines[cursor].trim())) {
        inner.push(lines[cursor]);
        cursor += 1;
      }
      cursor += 1;

      const summaryIndex = inner.findIndex((row) =>
        /^<summary>(.*?)<\/summary>$/i.test(row.trim()),
      );
      let summaryText = "Spoiler";
      if (summaryIndex >= 0) {
        summaryText = inner[summaryIndex].trim().match(/^<summary>(.*?)<\/summary>$/i)[1];
        inner.splice(summaryIndex, 1);
      }

      blocks.push(
        <details key={key} className="md-details">
          <summary>{renderInline(summaryText, `${key}-summary`)}</summary>
          <div className="project-modal-markdown">
            {renderMarkdown(inner.join("\n"), `${key}-inner`)}
          </div>
        </details>,
      );
      continue;
    }

    const heading = value.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      const Tag = `h${heading[1].length}`;
      blocks.push(
        <Tag key={key}>{renderInline(heading[2], `${key}-inline`)}</Tag>,
      );
      cursor += 1;
      continue;
    }

    if (/^(-{3,}|\*{3,}|_{3,})$/.test(value)) {
      blocks.push(<hr key={key} />);
      cursor += 1;
      continue;
    }

    if (value.startsWith(">")) {
      const quote = [];
      while (cursor < lines.length && lines[cursor].trim().startsWith(">")) {
        quote.push(lines[cursor].trim().replace(/^>\s?/, ""));
        cursor += 1;
      }
      blocks.push(
        <blockquote key={key}>
          <div className="project-modal-markdown">
            {renderMarkdown(quote.join("\n"), `${key}-inner`)}
          </div>
        </blockquote>,
      );
      continue;
    }

    // GitHub-flavoured tables.
    if (value.includes("|") && TABLE_SEPARATOR.test(lines[cursor + 1] ?? "")) {
      const aligns = splitRow(lines[cursor + 1]).map(columnAlign);
      const header = splitRow(value);
      cursor += 2;

      const rows = [];
      while (
        cursor < lines.length &&
        lines[cursor].trim() &&
        lines[cursor].includes("|")
      ) {
        rows.push(splitRow(lines[cursor]));
        cursor += 1;
      }

      blocks.push(
        <div className="md-table-wrap" key={key}>
          <table>
            <thead>
              <tr>
                {header.map((cell, index) => (
                  <th key={`${key}-th${index}`} style={{ textAlign: aligns[index] ?? "left" }}>
                    {renderInline(cell, `${key}-th${index}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rowIndex) => (
                <tr key={`${key}-tr${rowIndex}`}>
                  {row.map((cell, cellIndex) => (
                    <td
                      key={`${key}-td${rowIndex}-${cellIndex}`}
                      style={{ textAlign: aligns[cellIndex] ?? "left" }}
                    >
                      {renderInline(cell, `${key}-td${rowIndex}-${cellIndex}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }

    const list = line.match(/^(\s*)([-*+]|\d+[.)])\s+(.*)$/);
    if (list) {
      const ordered = /^\d/.test(list[2]);
      const items = [];
      while (cursor < lines.length) {
        const item = lines[cursor].match(/^(\s*)([-*+]|\d+[.)])\s+(.*)$/);
        if (!item) break;
        items.push(item[3]);
        cursor += 1;
      }
      const Tag = ordered ? "ol" : "ul";
      blocks.push(
        <Tag key={key}>
          {items.map((item, index) => {
            const task = item.match(/^\[([ xX])\]\s+(.*)$/);
            return (
              <li
                className={task ? "md-task" : undefined}
                key={`${key}-li${index}`}
              >
                {task && (
                  <input
                    aria-label={task[2]}
                    checked={task[1].toLowerCase() === "x"}
                    readOnly
                    type="checkbox"
                  />
                )}
                {renderInline(task ? task[2] : item, `${key}-li${index}`)}
              </li>
            );
          })}
        </Tag>,
      );
      continue;
    }

    const paragraph = [];
    while (
      cursor < lines.length &&
      lines[cursor].trim() &&
      !startsBlock(lines[cursor], lines[cursor + 1])
    ) {
      paragraph.push(lines[cursor]);
      cursor += 1;
    }

    if (paragraph.length) {
      blocks.push(
        <p key={key}>
          {paragraph.map((text, index) => (
            <Fragment key={`${key}-p${index}`}>
              {index > 0 && <br />}
              {renderInline(text, `${key}-p${index}`)}
            </Fragment>
          ))}
        </p>,
      );
    }
  }

  return <>{blocks}</>;
}

export default function Markdown({ source }) {
  return <div className="project-modal-markdown">{renderMarkdown(source)}</div>;
}
