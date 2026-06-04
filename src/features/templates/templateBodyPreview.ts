const DEFAULT_TEMPLATE_BODY_PREVIEW_MAX_LENGTH = 140;

export function getTemplateBodyPreview(
  body: string,
  maxLength = DEFAULT_TEMPLATE_BODY_PREVIEW_MAX_LENGTH,
): string {
  const normalizedBody = body.replace(/\s+/g, ' ').trim();

  if (normalizedBody.length <= maxLength) {
    return normalizedBody;
  }

  return `${normalizedBody.slice(0, Math.max(0, maxLength - 1)).trimEnd()}…`;
}
