// src/components/OfferSearch.tsx
import * as React from 'react';
import { useXmlCache } from './use-xml-cache';
import {
  Box, Stack, TextField, Button, Typography, Alert, Card, CardContent,
} from '@mui/material';
import { parseOfferBasic, type ParsedOfferPreview } from './xml-parser/parse-offer';
import { CopyableText } from './components/copyable-text';
import { HtmlCodeBlock } from './components/code-block';
import { OfferLinkActions } from './components/offer-link';
import { OfferPrimaryImage } from './components/offer-primary-image';

export function OfferSearch() {
  const { status, error, parseXml } = useXmlCache();
  const [offerId, setOfferId] = React.useState('');
  const [result, setResult] = React.useState<null | ParsedOfferPreview>(null);
  const [searchErr, setSearchErr] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  async function handleSearch() {
    setSearchErr(null);
    setResult(null);

    const id = offerId.trim();
    if (!id) {
      setSearchErr('Введите id оффера');
      return;
    }
    if (status !== 'ready') {
      setSearchErr('Сначала загрузите XML (он должен быть в кеше).');
      return;
    }

    setLoading(true);
    try {
      const doc = await parseXml();
      if (!doc) {
        setSearchErr('Не удалось распарсить XML.');
        return;
      }

      // Ищем по атрибуту id (CSS-селектор)
      const offer = doc.querySelector(`offer[id="${CSS.escape(id)}"]`);
      if (!offer) {
        setSearchErr(`offer с id="${id}" не найден`);
        return;
      }

      // const raw = new XMLSerializer().serializeToString(offer);

      setResult(parseOfferBasic(offer));
    } finally {
      setLoading(false);
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault();
      void handleSearch();
    }
  }

  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      {/* Статус источника */}
      {status === 'loading' && <Typography>Проверяем кеш…</Typography>}
      {status === 'error' && error && <Alert severity="error">{error}</Alert>}
      {status !== 'ready' && (
        <Typography color="text.secondary">
          Файл ещё не загружен: выберите его на предыдущем шаге.
        </Typography>
      )}

      {/* Поле ввода и кнопка поиска */}
      <Stack direction="row" spacing={2} alignItems="center">
        <TextField
          size="small"
          label="offer id"
          placeholder="например, 14321"
          value={offerId}
          onChange={(e) => setOfferId(e.target.value)}
          onKeyDown={onKeyDown}
          sx={{ maxWidth: 260 }}
        />
        <Button
          variant="contained"
          onClick={handleSearch}
          disabled={status !== 'ready' || loading}
        >
          {loading ? 'Ищем…' : 'Найти'}
        </Button>
      </Stack>

      {searchErr && <Alert severity="warning">{searchErr}</Alert>}

      {/* Результат */}
      {result && (
        <Card variant="outlined">
          <CardContent>
            <Stack direction={'row'} justifyContent={'space-between'}>
              <Typography variant="subtitle1" gutterBottom>
                Найден товар: <Typography component={'span'} fontWeight={600}>{result.title}</Typography>
              </Typography>
              <OfferLinkActions url={result.url} />
            </Stack>
            <CopyableText
              label='Заголовок и расширенный заголовок'
              value={result.title ?? '-'}
              sx={{ mb: 1 }}
            />
            <CopyableText
              label='Цена'
              value={result.price ?? '-'}
              sx={{ mb: 1 }}
            />
            <CopyableText
              label='SEO Описание'
              value={result.SEODescription ?? '-'}
              sx={{ mb: 1 }}
            />
            <HtmlCodeBlock
              value={result.htmlDescription}
              title='Содержимое'
              height={420}
            />
            {result.primaryImage && (
              <Box sx={{ mt: 2 }}>
                <OfferPrimaryImage imageUrl={result.primaryImage} title={result.title} height={200}/>
              </Box>
            )}
          </CardContent>
        </Card>
      )}
    </Box>
  );
}
