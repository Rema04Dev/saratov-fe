import * as React from 'react';
import { Box, Tooltip, Typography, Snackbar } from '@mui/material';

type Props = {
  value: string;
  label?: string;            // подпись слева, напр. "name:"
  sx?: object;               // для стилизации
};

export function CopyableText({ value, label, sx }: Props) {
  const [openToast, setOpenToast] = React.useState(false);
  const [hover, setHover] = React.useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setOpenToast(true);
    } catch {
      // На всякий случай fallback
      const ta = document.createElement('textarea');
      ta.value = value;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch {}
      document.body.removeChild(ta);
      setOpenToast(true);
    }
  }

  return (
    <>
      <Tooltip title={hover ? 'Кликни, чтобы скопировать' : ''} arrow>
        <Box
          onClick={handleCopy}
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleCopy()}
          sx={{
            // display: 'inline-flex',
            alignItems: 'baseline',
            gap: 1,
            px: 1,
            py: 0.5,
            borderRadius: 1,
            cursor: 'pointer',
            userSelect: 'text',
            '&:hover': { bgcolor: 'action.hover' },
            ...sx,
          }}
        >
          {label && (
            <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
              {label}
            </Typography>
          )}
          <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
            {value || '—'}
          </Typography>
        </Box>
      </Tooltip>

      <Snackbar
        open={openToast}
        autoHideDuration={1400}
        onClose={() => setOpenToast(false)}
        message="Скопировано"
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </>
  );
}
