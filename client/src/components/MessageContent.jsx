import { Fragment, useMemo } from 'react'

function renderInline(text) {
  if (!text) return null
  const tokens = text.split(/(\*\*[^*\n]+\*\*|`[^`\n]+`)/g).filter((token) => token !== '')

  return tokens.map((token, index) => {
    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      return <strong key={index}>{token.slice(2, -2)}</strong>
    }
    if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
      return (
        <code key={index} className="message-inline-code">
          {token.slice(1, -1)}
        </code>
      )
    }
    return <Fragment key={index}>{token}</Fragment>
  })
}

function renderLines(text) {
  const lines = text.split('\n')
  return lines.map((line, index) => (
    <Fragment key={index}>
      {index > 0 && <br />}
      {renderInline(line)}
    </Fragment>
  ))
}

function isBlockStart(line) {
  const trimmed = line.trim()
  return (
    trimmed.startsWith('```') ||
    /^#{1,4}\s+/.test(trimmed) ||
    /^[-*•]\s+/.test(trimmed) ||
    /^\d+[.)]\s+/.test(trimmed)
  )
}

function splitTableRow(line) {
  let trimmed = line.trim()
  if (trimmed.startsWith('|')) trimmed = trimmed.slice(1)
  if (trimmed.endsWith('|')) trimmed = trimmed.slice(0, -1)
  return trimmed.split('|').map((cell) => cell.trim())
}

function isTableSeparator(line) {
  const trimmed = line.trim()
  if (!trimmed.includes('|')) return false
  const cells = splitTableRow(trimmed)
  if (cells.length < 2) return false
  return cells.every((cell) => /^:?-{2,}:?$/.test(cell))
}

function isTableHeader(lines, index) {
  const line = lines[index]
  if (!line || !line.includes('|')) return false
  const nextLine = lines[index + 1]
  if (!nextLine || !isTableSeparator(nextLine)) return false
  const headers = splitTableRow(line)
  const separators = splitTableRow(nextLine)
  return headers.length >= 2 && headers.length === separators.length
}

/**
 * Convert a lightweight subset of Markdown into React elements.
 * No HTML is injected, so model output cannot introduce markup or scripts.
 */
export function parseMessageBlocks(rawText) {
  const text = String(rawText || '').replace(/\r\n/g, '\n')
  const lines = text.split('\n')
  const blocks = []
  let index = 0

  while (index < lines.length) {
    const line = lines[index]
    const trimmed = line.trim()

    if (!trimmed) {
      index += 1
      continue
    }

    if (trimmed.startsWith('```')) {
      const language = trimmed.slice(3).trim()
      const codeLines = []
      index += 1
      while (index < lines.length && !lines[index].trim().startsWith('```')) {
        codeLines.push(lines[index])
        index += 1
      }
      if (index < lines.length) index += 1
      blocks.push({ type: 'code', language, code: codeLines.join('\n') })
      continue
    }

    const headingMatch = trimmed.match(/^#{1,4}\s+(.+)$/)
    if (headingMatch) {
      blocks.push({ type: 'heading', text: headingMatch[1].replace(/\*\*/g, '') })
      index += 1
      continue
    }

    if (isTableHeader(lines, index)) {
      const headers = splitTableRow(line)
      index += 2
      const rows = []
      while (index < lines.length) {
        const rowLine = lines[index]
        const rowTrimmed = rowLine.trim()
        if (!rowTrimmed || !rowTrimmed.includes('|')) break
        if (isBlockStart(rowLine) || isTableHeader(lines, index)) break
        const cells = splitTableRow(rowLine)
        rows.push(headers.map((_, cellIndex) => cells[cellIndex] || ''))
        index += 1
      }
      blocks.push({ type: 'table', headers, rows })
      continue
    }

    const unorderedMatch = trimmed.match(/^[-*•]\s+(.+)$/)
    if (unorderedMatch) {
      const items = []
      while (index < lines.length) {
        const itemMatch = lines[index].trim().match(/^[-*•]\s+(.+)$/)
        if (!itemMatch) break
        items.push(itemMatch[1])
        index += 1
      }
      blocks.push({ type: 'ul', items })
      continue
    }

    const orderedMatch = trimmed.match(/^\d+[.)]\s+(.+)$/)
    if (orderedMatch) {
      const items = []
      while (index < lines.length) {
        const itemMatch = lines[index].trim().match(/^\d+[.)]\s+(.+)$/)
        if (!itemMatch) break
        items.push(itemMatch[1])
        index += 1
      }
      blocks.push({ type: 'ol', items })
      continue
    }

    const paragraphLines = []
    while (
      index < lines.length &&
      lines[index].trim() &&
      !isBlockStart(lines[index]) &&
      !isTableHeader(lines, index)
    ) {
      paragraphLines.push(lines[index].trim())
      index += 1
    }

    if (paragraphLines.length > 0) {
      blocks.push({ type: 'paragraph', text: paragraphLines.join('\n') })
    } else {
      // Defensive fallback so the loop always advances.
      blocks.push({ type: 'paragraph', text: trimmed })
      index += 1
    }
  }

  return blocks
}

const MessageContent = ({ text }) => {
  const blocks = useMemo(() => parseMessageBlocks(text), [text])

  return (
    <div className="message-content">
      {blocks.map((block, index) => {
        if (block.type === 'code') {
          return (
            <div className="message-code-block" key={index}>
              {block.language && <span className="message-code-lang">{block.language}</span>}
              <pre>
                <code>{block.code}</code>
              </pre>
            </div>
          )
        }

        if (block.type === 'heading') {
          return (
            <h4 className="message-heading" key={index}>
              {renderInline(block.text)}
            </h4>
          )
        }

        if (block.type === 'table') {
          return (
            <div className="message-table-wrap" key={index}>
              <table className="message-table">
                <thead>
                  <tr>
                    {block.headers.map((header, cellIndex) => (
                      <th key={cellIndex}>{renderInline(header)}</th>
                    ))}
                  </tr>
                </thead>
                {block.rows.length > 0 && (
                  <tbody>
                    {block.rows.map((row, rowIndex) => (
                      <tr key={rowIndex}>
                        {row.map((cell, cellIndex) => (
                          <td key={cellIndex}>{renderInline(cell)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                )}
              </table>
            </div>
          )
        }

        if (block.type === 'ul') {
          return (
            <ul className="message-list" key={index}>
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex}>{renderInline(item)}</li>
              ))}
            </ul>
          )
        }

        if (block.type === 'ol') {
          return (
            <ol className="message-list message-list--ordered" key={index}>
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex}>{renderInline(item)}</li>
              ))}
            </ol>
          )
        }

        return (
          <p key={index} className="message-paragraph">
            {renderLines(block.text)}
          </p>
        )
      })}
    </div>
  )
}

export default MessageContent
