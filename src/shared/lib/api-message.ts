export function getApiMessage(
  payload: { message?: string } | undefined,
  fallback: string,
) {
  const message = payload?.message?.trim();
  return message || fallback;
}
