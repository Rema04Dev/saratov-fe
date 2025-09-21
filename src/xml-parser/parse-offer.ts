import { buildSpecsHtml, parseOfferParams, type OfferParam } from "./parse-params";

function isValidHttpUrl(s: string): boolean {
  try {
    const u = new URL(s);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

function parsePictures(offerEl: Element): string[] {
  return Array.from(offerEl.getElementsByTagName('picture'))
    .map(n => (n.textContent ?? '').trim())
    .filter(u => u && isValidHttpUrl(u));
}

export type ParsedOfferPreview = {
  title: string;
  SEODescription: string;
  price: string;
  htmlDescription: string;
  url?: string;
  pictures: string[];       // <<<
  primaryImage?: string;
};

// безопасно достаём текст первого дочернего тега (с trim)
function textOf(el: Element, tagName: string): string | null {
  const node = el.getElementsByTagName(tagName)[0];
  if (!node) return null;
  const txt = node.textContent ?? '';
  return txt.trim();
}

/** Добавляет блок спецификаций к descriptionHtml (если есть параметры) */
export function enrichDescriptionHtml(descriptionHtml: string, params: OfferParam[]): string {
  const specs = buildSpecsHtml(params);
  if (!specs) return descriptionHtml?.trim() ?? '';
  const base = (descriptionHtml ?? '').trim();
  // Между описанием и спеками вставим пустую строку для читабельности
  return base ? `${base}\n\n${specs}` : specs;
}


function buildDescription(title: string, region: string) {
  return `${title} - купить недорого в ${region}: Фото, описание, характеристики, отзывы. Самая низкая стоимость оборудования на Российском рынке. Доставка по РФ и СНГ.`
}

// парсим только базовые поля (пока — только title из <name>)
export function parseOfferBasic(offerEl: Element): ParsedOfferPreview {
  const title = textOf(offerEl, 'name') ?? ''; // если тега нет — пустая строка
  const price = textOf(offerEl, 'price') ?? '';
  const descriptionHtml = textOf(offerEl, 'description') ?? ''
  const params = parseOfferParams(offerEl);

  const urlRaw = textOf(offerEl, 'url') ?? '';
  const url = isValidHttpUrl(urlRaw) ? urlRaw : undefined;

  const pictures = parsePictures(offerEl);
  const primaryImage = pictures[0];

  // optional
  const vendorCode = textOf(offerEl, 'vendorCode') ?? ''
  if (vendorCode) params.push({ name: 'Код товара', value: vendorCode });

  const htmlDescription = enrichDescriptionHtml(descriptionHtml, params);

  return {
    title,
    price,
    SEODescription: buildDescription(title, 'Саратове'),
    htmlDescription,
    url,
    pictures,
    primaryImage,
  };
}
