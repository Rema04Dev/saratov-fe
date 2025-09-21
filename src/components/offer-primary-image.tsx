// src/components/OfferPrimaryImage.tsx
import {
  Card, CardContent, CardActions, Button, Box, Typography, Stack, Alert
} from '@mui/material';

type Props = {
  imageUrl?: string;   // первая картинка
  title?: string;      // название товара
  height?: number;     // высота превью
};


// чистим имя файла под Windows/macOS/Linux (убираем запрещённые символы)
function sanitizeFilename(name: string, maxLen = 120): string {
  const cleaned = name
    .replace(/[\\/:*?"<>|]/g, ' ')   // запрещённые
    .replace(/\s+/g, ' ')            // схлопываем пробелы
    .trim();
  return cleaned.slice(0, maxLen);
}

export function OfferPrimaryImage({ imageUrl, title = 'image', height = 260 }: Props) {
if (!imageUrl) return <Alert severity="info">У оффера нет изображений.</Alert>;

  // Вариант 1 — просто открыть в новой вкладке (навигация, без fetch/CORS)
  const openInNewTab = () => {
    window.open(imageUrl, '_blank', 'noopener,noreferrer');
  };

  // Вариант 2 — попытаться скачать через <a download>; на кросс-домене
  // браузер может игнорировать имя и повести себя как навигация.
  const downloadSimple = () => {
    const a = document.createElement('a');
    a.href = imageUrl;
    a.target = '_blank';           // чтобы не перезагружать SPA
    a.rel = 'noopener noreferrer';
    a.download = sanitizeFilename(title); // может быть проигнорировано на чужом домене
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  return (
    <Card variant="outlined" sx={{ borderRadius: 2 }}>
      <CardContent>
        <Stack spacing={1}>
          <Typography variant="subtitle2" color="text.secondary">Изображение</Typography>
          <Box
            component="img"
            src={imageUrl}
            alt={title}
            sx={{
              display: 'block',
              maxHeight: height,
              width: 'auto',
              maxWidth: '100%',
              objectFit: 'contain',
              borderRadius: 1,
              border: '1px solid',
              borderColor: 'divider',
              bgcolor: 'grey.50',
            }}
          />
          <Typography variant="caption" color="text.secondary">{imageUrl}</Typography>
        </Stack>
      </CardContent>

      <CardActions sx={{ justifyContent: 'flex-end', px: 2, pb: 2, gap: 1 }}>
        <Button variant="outlined" onClick={openInNewTab}>
          Открыть в новой вкладке
        </Button>
        <Button variant="contained" onClick={downloadSimple}>
          Скачать
        </Button>
      </CardActions>
    </Card>
  );
}
