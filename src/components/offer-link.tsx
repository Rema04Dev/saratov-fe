// src/components/OfferLinkActions.tsx
import * as React from 'react';
import {
  Box, Stack, Button, Alert, Card, CardContent, IconButton, Tooltip, Typography,
} from '@mui/material';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import CloseIcon from '@mui/icons-material/Close';

type Props = {
  url?: string;
  height?: number; // высота iframe
};

export function OfferLinkActions({ url, height = 520 }: Props) {
  const [showFrame, setShowFrame] = React.useState(false);

  if (!url) {
    return <Alert severity="info">Ссылка отсутствует в оффере.</Alert>;
  }

  const openNewTab = () => {
    // безопаснее, чем <a target>, т.к. без доступа opener
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <Stack spacing={1.5}>
      <Stack direction="row" spacing={1}>
        <Button
          variant="contained"
          startIcon={<OpenInNewIcon />}
          onClick={openNewTab}
          size='small'
        >
          Открыть оригинал
        </Button>

        {/* <Button
          variant="outlined"
          onClick={() => setShowFrame((v) => !v)}
        >
          {showFrame ? 'Скрыть фрейм' : 'Открыть во фрейме'}
        </Button> */}
      </Stack>

      {showFrame && (
        <Card variant="outlined" sx={{ borderRadius: 2 }}>
          <CardContent sx={{ p: 1.5 }}>
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
              <Typography variant="subtitle2" color="text.secondary">
                Предпросмотр: {url}
              </Typography>
              <Tooltip title="Закрыть">
                <IconButton size="small" onClick={() => setShowFrame(false)}>
                  <CloseIcon fontSize="inherit" />
                </IconButton>
              </Tooltip>
            </Stack>

            <Box
              sx={{
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 1,
                overflow: 'hidden',
                height,
              }}
            >
              <iframe
                src={url}
                title="offer-preview"
                width="100%"
                height="100%"
                // sandbox ограничивает, если нужно больше — расширь список allow-прав
                // sandbox="allow-same-origin allow-forms allow-scripts allow-popups allow-popups-to-escape-sandbox"
                // referrerPolicy="no-referrer"
                style={{ border: 0 }}
              />
            </Box>

            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
              Примечание: некоторые сайты запрещают встраивание во фрейм (X-Frame-Options / CSP). В таком случае используйте «Открыть в новой вкладке».
            </Typography>
          </CardContent>
        </Card>
      )}
    </Stack>
  );
}
