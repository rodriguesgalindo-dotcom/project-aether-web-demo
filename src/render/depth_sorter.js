export function buildRenderQueue(buckets) {
  const queue = [];
  for (const list of buckets) {
    for (const item of list) {
      const footY = item.footY ?? item.y ?? 0;
      queue.push({ item, footY, tie: item.renderOrder ?? 0 });
    }
  }
  queue.sort((a, b) => (a.footY - b.footY) || (a.tie - b.tie));
  return queue;
}
