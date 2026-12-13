const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
  day: '2-digit',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

export function formatUnixTime(timeInSeconds: number): string {
  return dateFormatter.format( new Date(timeInSeconds * 1000));
}