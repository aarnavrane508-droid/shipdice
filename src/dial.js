export function dialStops(count, selected = -1) {
  if (!Number.isInteger(count) || count < 1) throw new Error('Dial needs at least one idea.');
  const step = 360 / count;
  return Array.from({ length: count }, (_, index) => {
    const color = index === selected ? 'var(--mint)' : index % 2 ? 'var(--dial-light)' : 'var(--dial-dark)';
    return `${color} ${index * step}deg ${(index + 1) * step}deg`;
  }).join(', ');
}
export function landingRotation(count, index, previous = 0) {
  if (!Number.isInteger(count) || count < 1 || !Number.isInteger(index) || index < 0 || index >= count) throw new Error('Invalid dial selection.');
  const target = (360 - (index + .5) * 360 / count) % 360;
  return Math.ceil(previous / 360) * 360 + 4 * 360 + target;
}
