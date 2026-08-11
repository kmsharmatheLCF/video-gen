const VOID_ELEMENTS = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr",
]);

function extractCompleteCssRules(
  partialCss: string
): string {
  let depth = 0;
  let ruleStart = 0;
  let result = "";

  for (
    let index = 0;
    index < partialCss.length;
    index += 1
  ) {
    const character = partialCss[index];

    if (character === "{") {
      if (depth === 0) {
        ruleStart = index;
      }

      depth += 1;
      continue;
    }

    if (character === "}" && depth > 0) {
      depth -= 1;

      if (depth === 0) {
        result +=
          partialCss.slice(
            ruleStart,
            index + 1
          ) + "\n";
      }
    }
  }

  return result.trim();
}

function sanitizeIncompleteStyleBlocks(
  code: string
): string {
  const lastStyleOpen = code
    .toLowerCase()
    .lastIndexOf("<style");

  const lastStyleClose = code
    .toLowerCase()
    .lastIndexOf("</style>");

  if (
    lastStyleOpen === -1 ||
    lastStyleOpen <= lastStyleClose
  ) {
    return code;
  }

  const beforeStyle = code.slice(
    0,
    lastStyleOpen
  );

  const styleSection = code.slice(
    lastStyleOpen
  );

  const openTagMatch = styleSection.match(
    /^<style\b[^>]*>/i
  );

  if (!openTagMatch) {
    return beforeStyle;
  }

  const cssContent = styleSection.slice(
    openTagMatch[0].length
  );

  const validCss =
    extractCompleteCssRules(cssContent);

  if (!validCss) {
    return beforeStyle;
  }

  return (
    beforeStyle +
    openTagMatch[0] +
    validCss +
    "\n</style>"
  );
}

function stripIncompleteTrailingTag(
  code: string
): string {
  return code.replace(/<[^>\n]*$/m, "");
}

function closeUnclosedTags(
  html: string
): string {
  const tagStack: string[] = [];
  const tagPattern =
    /<\/?([a-zA-Z][\w-]*)\b[^>]*\/?>/g;

  let match: RegExpExecArray | null =
    tagPattern.exec(html);

  while (match !== null) {
    const fullTag = match[0];
    const tagName = match[1].toLowerCase();

    if (fullTag.startsWith("<!--")) {
      match = tagPattern.exec(html);
      continue;
    }

    if (fullTag.endsWith("/>")) {
      match = tagPattern.exec(html);
      continue;
    }

    if (VOID_ELEMENTS.has(tagName)) {
      match = tagPattern.exec(html);
      continue;
    }

    if (fullTag.startsWith("</")) {
      const topTag = tagStack.at(-1);

      if (topTag === tagName) {
        tagStack.pop();
      }
    } else {
      tagStack.push(tagName);
    }

    match = tagPattern.exec(html);
  }

  if (tagStack.length === 0) {
    return html;
  }

  let closingTags = "";

  for (
    let index = tagStack.length - 1;
    index >= 0;
    index -= 1
  ) {
    closingTags += `</${tagStack[index]}>`;
  }

  return html + closingTags;
}

export function sanitizePartialCode(
  code: string
): string {
  if (!code.trim()) {
    return "";
  }

  let sanitized = code;

  sanitized =
    sanitizeIncompleteStyleBlocks(
      sanitized
    );

  sanitized =
    stripIncompleteTrailingTag(
      sanitized
    );

  sanitized = closeUnclosedTags(sanitized);

  return sanitized;
}

export function createPreviewDocument(
  code: string
): string {
  const safeCode = sanitizePartialCode(code);

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <meta
    name="viewport"
    content="width=device-width, initial-scale=1.0"
  />
  <style>
    * {
      box-sizing: border-box;
    }

    html,
    body {
      margin: 0;
      padding: 0;
      min-height: 100%;
      font-family: Arial, sans-serif;
    }

    body {
      padding: 24px;
      background: #ffffff;
    }
  </style>
</head>
<body>
  ${safeCode}
</body>
</html>`;
}
