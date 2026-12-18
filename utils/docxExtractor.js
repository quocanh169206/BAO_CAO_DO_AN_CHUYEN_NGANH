const fs = require('fs');
const JSZip = require('jszip');

const XML_ENTITY_MAP = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&apos;': "'"
};

function decodeXmlEntities(text) {
  if (!text) return '';
  return text
    .replace(/&(amp|lt|gt|quot|apos);/g, (m) => XML_ENTITY_MAP[m] || m)
    .replace(/&#(\d+);/g, (_, num) => String.fromCharCode(Number(num)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
}

function stripIgnoredXml(xml) {
  return xml
    .replace(/<w:del\b[\s\S]*?<\/w:del>/g, '')
    .replace(/<w:instrText\b[\s\S]*?<\/w:instrText>/g, '')
    .replace(/<w:fldSimple\b[^>]*>([\s\S]*?)<\/w:fldSimple>/g, '$1');
}

function extractTextFromParagraphXml(pXml) {
  if (!pXml) return '';
  const cleaned = stripIgnoredXml(pXml);
  const parts = [];
  const tokenRe = /<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>|<w:tab\b[^>]*\/>|<w:br\b[^>]*\/>|<w:cr\b[^>]*\/>/g;
  let m;
  while ((m = tokenRe.exec(cleaned)) !== null) {
    if (m[1] !== undefined) {
      parts.push(decodeXmlEntities(m[1]));
    } else if (m[0].startsWith('<w:tab')) {
      parts.push(' ');
    } else {
      parts.push('\n');
    }
  }
  return parts
    .join('')
    .replace(/[ \t]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

async function buildStyleMap(zip) {
  const styleMap = {};
  const stylesEntry = zip.file('word/styles.xml');
  if (!stylesEntry) return styleMap;

  try {
    const stylesXml = await stylesEntry.async('string');
    const styleBlocks = stylesXml.match(/<w:style\b[\s\S]*?<\/w:style>/g) || [];
    for (const block of styleBlocks) {
      const idMatch = block.match(/\bw:styleId="([^"]+)"/);
      const nameMatch = block.match(/<w:name\b[^>]*\bw:val="([^"]+)"/);
      if (idMatch && nameMatch) {
        styleMap[idMatch[1]] = nameMatch[1];
      }
    }
  } catch (e) {
    // Bỏ qua nếu styles.xml không đọc được
  }
  return styleMap;
}

function detectHeadingLevel(pXml, styleMap) {
  const pPrMatch = pXml.match(/<w:pPr\b[\s\S]*?<\/w:pPr>/);
  if (!pPrMatch) return 0;
  const pPr = pPrMatch[0];

  const styleMatch = pPr.match(/<w:pStyle\b[^>]*\bw:val="([^"]+)"/);
  if (styleMatch) {
    const styleId = styleMatch[1];
    const styleName = (styleMap[styleId] || styleId).toLowerCase().trim();
    if (styleName === 'title') return 1;
    if (styleName === 'subtitle') return 2;
    const hMatch = styleName.match(/heading\s*(\d+)/i);
    if (hMatch) {
      return Math.min(4, Math.max(1, Number(hMatch[1])));
    }
  }

  const outlineMatch = pPr.match(/<w:outlineLvl\b[^>]*\bw:val="(\d+)"/);
  if (outlineMatch) {
    const lvl = Number(outlineMatch[1]);
    if (lvl >= 0 && lvl <= 3) return lvl + 1;
  }

  return 0;
}

function isListParagraph(pXml) {
  const pPrMatch = pXml.match(/<w:pPr\b[\s\S]*?<\/w:pPr>/);
  return Boolean(pPrMatch && /<w:numPr\b/.test(pPrMatch[0]));
}

function extractTableRows(tblXml) {
  const rows = [];
  const trMatches = tblXml.match(/<w:tr\b[\s\S]*?<\/w:tr>/g) || [];
  for (const trXml of trMatches) {
    const cells = [];
    const tcMatches = trXml.match(/<w:tc\b[\s\S]*?<\/w:tc>/g) || [];
    for (const tcXml of tcMatches) {
      const pMatches = tcXml.match(/<w:p\b[\s\S]*?<\/w:p>/g) || [];
      const cellLines = pMatches
        .map((p) => extractTextFromParagraphXml(p))
        .filter(Boolean);
      cells.push(cellLines.join('\n'));
    }
    if (cells.some((c) => c.length > 0)) {
      rows.push(cells);
    }
  }
  return rows;
}

function splitTopLevelBodyElements(bodyXml) {
  const elements = [];
  const tagRe = /<(\/?)w:(tbl|p)\b([^>]*)>/g;
  let tableDepth = 0;
  let tableStart = -1;
  let pDepth = 0;
  let pStart = -1;
  let m;

  while ((m = tagRe.exec(bodyXml)) !== null) {
    const isClosing = m[1] === '/';
    const tagName = m[2];
    const attrs = m[3] || '';
    const isSelfClosing = !isClosing && /\/\s*$/.test(attrs);
    const matchEnd = m.index + m[0].length;

    if (isSelfClosing) continue;

    if (tagName === 'tbl') {
      if (!isClosing) {
        if (tableDepth === 0) {
          tableStart = m.index;
        }
        tableDepth += 1;
      } else if (tableDepth > 0) {
        tableDepth -= 1;
        if (tableDepth === 0 && tableStart >= 0) {
          elements.push({ type: 'table', xml: bodyXml.slice(tableStart, matchEnd) });
          tableStart = -1;
        }
      }
      continue;
    }

    if (tableDepth === 0 && tagName === 'p') {
      if (!isClosing) {
        if (pDepth === 0) {
          pStart = m.index;
        }
        pDepth += 1;
      } else if (pDepth > 0) {
        pDepth -= 1;
        if (pDepth === 0 && pStart >= 0) {
          elements.push({ type: 'paragraph', xml: bodyXml.slice(pStart, matchEnd) });
          pStart = -1;
        }
      }
    }
  }

  return elements;
}

async function extractDocxContent(filePath) {
  const buffer = await fs.promises.readFile(filePath);
  const zip = await JSZip.loadAsync(buffer);
  const docEntry = zip.file('word/document.xml');
  if (!docEntry) {
    throw new Error('Tệp DOCX không hợp lệ hoặc thiếu word/document.xml.');
  }

  const [docXml, styleMap] = await Promise.all([
    docEntry.async('string'),
    buildStyleMap(zip)
  ]);

  const bodyMatch = docXml.match(/<w:body\b[^>]*>([\s\S]*?)<\/w:body>/);
  const bodyXml = bodyMatch ? bodyMatch[1] : docXml;
  const rawElements = splitTopLevelBodyElements(bodyXml);

  const blocks = [];
  let paragraphCount = 0;
  let tableCount = 0;
  let wordCount = 0;

  for (const el of rawElements) {
    if (el.type === 'paragraph') {
      const text = extractTextFromParagraphXml(el.xml);
      if (!text) continue;

      const headingLevel = detectHeadingLevel(el.xml, styleMap);
      const isList = headingLevel === 0 && isListParagraph(el.xml);
      paragraphCount += 1;
      wordCount += text.split(/\s+/).filter(Boolean).length;

      blocks.push({
        type: headingLevel > 0 ? 'heading' : (isList ? 'list-item' : 'paragraph'),
        level: headingLevel,
        text
      });
    } else if (el.type === 'table') {
      const rows = extractTableRows(el.xml);
      if (rows.length === 0) continue;

      tableCount += 1;
      for (const row of rows) {
        for (const cell of row) {
          wordCount += cell.split(/\s+/).filter(Boolean).length;
        }
      }

      blocks.push({
        type: 'table',
        rows
      });
    }
  }

  return {
    stats: {
      blockCount: blocks.length,
      paragraphCount,
      tableCount,
      wordCount
    },
    blocks
  };
}

module.exports = {
  extractDocxContent
};
