export type OfferParam = { name: string; value: string };

/** true => этот param НУЖНО исключить */
function shouldExcludeParam(nameRaw: string): boolean {
  const name = nameRaw.trim();

  // ключевые исключения
  const bannedExact = ['общий остаток', 'бренд'];
  if (bannedExact.includes(name.toLowerCase())) return true;

  // любые "склад ..." и "чск ..."
  if (/склад/i.test(name)) return true;  // ловит "Склад ЕКБ", "Склад Казань" и т.п.
  if (/чск/i.test(name)) return true;    // ловит "ЧСК1", "ЧСК2", "ЧСКХ"

  return false;
}

// простой эскейп, чтобы не сломать HTML
function escapeHtml(s: string) {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/** Собирает HTML со спецификациями в формате <div class="text__specs"><dl>...</dl></div> */
export function buildSpecsHtml(params: OfferParam[]): string {
  if (!params.length) return '';

  const items = params.map(({ name, value }) => {
    const n = escapeHtml(name.trim().replace(/:$/, '')); // двоеточие добавим сами
    const v = escapeHtml(String(value).trim());
    return `  <dl><dt><span>${n}: </span>${v}</dt></dl>`;
  });

  return `<div class="text__specs">\n${items.join('\n')}\n</div>`;
}

/** Достаём все <param name="...">value</param> с фильтрацией */
export function parseOfferParams(offerEl: Element): OfferParam[] {
  const params = Array.from(offerEl.getElementsByTagName('param'));
  const out: OfferParam[] = [];

  for (const p of params) {
    const nameAttr = p.getAttribute('name') || '';
    if (!nameAttr) continue; // без имени — пропускаем

    if (shouldExcludeParam(nameAttr)) continue;

    const value = (p.textContent ?? '').trim();
    // Хотим ли мы отбрасывать пустые/«0» значения для ВСЕХ полей?
    // По твоему правилу — нет, только для указанных исключений.
    // Поэтому оставляем как есть.
    out.push({ name: nameAttr.trim(), value });
  }

  return out;
}