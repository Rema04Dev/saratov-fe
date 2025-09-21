// src/components/HtmlCodeBlock.tsx
import * as React from 'react';
import { Box, Typography, IconButton, Tooltip, Stack } from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';

function escapeHtml(s: string) {
  return s
    .replaceAll(/&/g, '&amp;')
    .replaceAll(/</g, '&lt;')
    .replaceAll(/>/g, '&gt;');
}

// очень простой pretty-print: переносы и отступы по открывающим/закрывающим тегам
function prettyFormatHtml(html: string) {
  const tokens = html
    .replace(/\r\n?/g, '\n')
    .replace(/\t/g, '  ')
    .split(/(?=<)|(?<=>)/g) // разделяем по границам тегов
    .map(t => t.trim())
    .filter(Boolean);

  let pad = 0;
  const out: string[] = [];
  for (const t of tokens) {
    const isClose = /^<\/[^>]+>$/.test(t);
    const isOpen = /^<[^!/][^>]*[^/]?>$/.test(t);
    const isSelf = /^<[^>]+\/>$/.test(t) || /^<!|^<br|^<hr/i.test(t);

    if (isClose) pad = Math.max(0, pad - 1);
    out.push('  '.repeat(pad) + t);
    if (isOpen && !isSelf) pad++;
  }
  return out.join('\n');
}

type HtmlCodeBlockProps = {
  value: string;       // HTML-строка
  title?: string;      // Заголовок панели
  height?: number;     // ограничение высоты со скроллом
};

export function HtmlCodeBlock({ value, title = 'description (HTML)', height = 280 }: HtmlCodeBlockProps) {
  const [copied, setCopied] = React.useState(false);
  const pretty = React.useMemo(() => prettyFormatHtml(value), [value]);
  const escaped = React.useMemo(() => escapeHtml(pretty), [pretty]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(pretty);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {/* ignore */}
  }

  return (
    <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ px: 1.5, py: 1, bgcolor: 'background.default' }}>
        <Typography variant="subtitle2" color="text.secondary">{title}</Typography>
        <Tooltip title={copied ? 'Скопировано' : 'Скопировать'}>
          <IconButton size="small" onClick={copy}><ContentCopyIcon fontSize="inherit" /></IconButton>
        </Tooltip>
      </Stack>

      <Box
        component="pre"
        sx={{
          m: 0, px: 2, py: 1.5,
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
          fontSize: 12,
          lineHeight: 1.6,
          maxHeight: height,
          overflow: 'auto',
          bgcolor: 'grey.50',
        }}
        // показываем как текст — ЭКРАНИРОВАННО, НЕ РЕНДЕРИМ HTML!
        dangerouslySetInnerHTML={{ __html: `<code>${escaped}</code>` }}
      />
    </Box>
  );
}
