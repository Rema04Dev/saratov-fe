// src/components/XmlUploader.tsx
import React, { useRef } from 'react';
import { useXmlCache } from './use-xml-cache';
import {
  Box, Stack, Button, Typography, Alert, CircularProgress,
} from '@mui/material';

export function XmlUploader() {
  const { info, status, error, handlePickFile, clearCache, hasFile } = useXmlCache();
  const inputRef = useRef<HTMLInputElement | null>(null);

  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    await handlePickFile(f);
    e.target.value = '';
  }

  return (
    <Box>
      {/* Статусы */}
      {status === 'loading' && (
        <Stack direction="row" spacing={1} alignItems="center">
          <CircularProgress size={20} />
          <Typography>Проверяем кеш…</Typography>
        </Stack>
      )}
      {status === 'error' && error && <Alert severity="error">{error}</Alert>}

      {/* Либо выбор файла, либо карточка */}
      {!hasFile && status !== 'loading' && (
        <Stack direction="row" spacing={2} alignItems="center">
          <Button variant="contained" component="label">
            Выбрать XML-файл
            <input
              ref={inputRef}
              hidden
              type="file"
              accept=".xml,application/xml"
              onChange={onChange}
            />
          </Button>
          <Typography variant="body2" color="text.secondary">
            Файл ещё не загружен.
          </Typography>
        </Stack>
      )}

      {hasFile && status === 'ready' && (
        <Alert action={
          <Button variant="outlined" size='small' onClick={clearCache}>
            Очистить кеш
          </Button>
        }>
          <Typography variant="body1">
            {info?.name || '(без имени)'} {' '}
            {info?.size != null ? `${(info.size / 1024 / 1024).toFixed(1)} MB` : '—'} {' '}
            {/* {info?.lastModified ? new Date(info.lastModified).toLocaleString() : '—'} */}
          </Typography>
        </Alert>
      )}
    </Box>
  );
}
