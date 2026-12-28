export type Rule = [string, string];
export const key = (s: string) => s.normalize('NFC').trim().replace(/\s+/gu, ' ').toLowerCase();
export const same = (a: Rule, b: Rule) => key(a[0]) === key(b[0]) && key(a[1]) === key(b[1]);

// The arrow A -> B means "A requires B". Visit prerequisites first.
// Only the edges in the active path can be part of this cycle.
export function analyze(rules: Rule[], waived: number[] = []) {
  const names = new Map<string, string>();
  const needs = new Map<string, number[]>();
  rules.forEach(([from, to], i) => {
    for (const label of [from, to]) {
      const id = key(label);
      if (!names.has(id)) names.set(id, label.trim());
    }
    if (!waived.includes(i)) needs.set(key(from), [...(needs.get(key(from)) ?? []), i]);
  });
  const active = new Map<string, number>(),
    done = new Set<string>();
  const path: number[] = [],
    order: string[] = [];
  function visit(id: string): number[] | undefined {
    if (active.has(id)) return path.slice(active.get(id));
    if (done.has(id)) return;
    active.set(id, path.length);
    for (const i of needs.get(id) ?? []) {
      path.push(i);
      const loop = visit(key(rules[i][1]));
      if (loop) return loop;
      path.pop();
    }
    active.delete(id);
    done.add(id);
    order.push(names.get(id)!);
  }
  for (const id of names.keys()) {
    const loop = visit(id);
    if (loop) return { loop, order: [] as string[] };
  }
  return { loop: [] as number[], order };
}

export const patterns = [
  /admission|offer[ _-]*letter/i,
  /fee|receipt|payment/i,
  /scholarship|stipend/i,
  /marksheet|mark[ _-]*sheet|transcript/i,
  /bonafide|bona[ _-]*fide/i,
  /loan/i,
];
export type Entry = { name: string; student: string; category: number };
// Only use a clearly separated STU number. Ambiguity always goes to review.
export function classify(name: string): Entry {
  const ids = [...name.matchAll(/(?:^|[^a-z0-9])(stu[-_ ]?\d{2,8})(?=$|[^a-z0-9])/gi)];
  const categories = patterns.map((p, i) => (p.test(name) ? i : -1)).filter((i) => i >= 0);
  return {
    name,
    student: ids.length === 1 ? ids[0][1].toUpperCase().replace(/[-_ ]/g, '') : '',
    category: categories.length === 1 ? categories[0] : -1,
  };
}

// Any one-rule fix must cut the first detected cycle. Check candidates
// against the entire graph, including disconnected and overlapping cycles.
export function singleChanges(rules: Rule[], paused: number[] = []) {
  return analyze(rules, paused).loop.filter((i) => analyze(rules, [...paused, i]).loop.length === 0);
}
