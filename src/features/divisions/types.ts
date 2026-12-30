export interface DivisionItem {
  code: string;
  name: string;
  parentCode: string | null;
  leadCode: string | null;
  positions: string[];
}

export interface DivisionTreeNode extends DivisionItem {
  depth: number;
}

export interface DivisionInput {
  name: string;
  parentCode: string | null;
  leadCode: string | null;
}

export function flattenDivisionTree(
  divisions: DivisionItem[],
): DivisionTreeNode[] {
  const byParent = new Map<string | null, DivisionItem[]>();
  const knownCodes = new Set(divisions.map((item) => item.code));

  for (const division of divisions) {
    const parentKey =
      division.parentCode && knownCodes.has(division.parentCode)
        ? division.parentCode
        : null;
    const list = byParent.get(parentKey) ?? [];
    list.push(division);
    byParent.set(parentKey, list);
  }

  const result: DivisionTreeNode[] = [];
  const visited = new Set<string>();

  function visit(parentCode: string | null, depth: number) {
    const children = byParent.get(parentCode) ?? [];
    for (const child of children) {
      if (visited.has(child.code)) {
        continue;
      }
      visited.add(child.code);
      result.push({ ...child, depth });
      visit(child.code, depth + 1);
    }
  }

  visit(null, 0);
  return result;
}

export function getMaxTreeDepth(nodes: DivisionTreeNode[]): number {
  if (nodes.length === 0) {
    return 0;
  }
  return Math.max(...nodes.map((node) => node.depth)) + 1;
}

export function getDescendantCodes(
  divisions: DivisionItem[],
  rootCode: string,
): Set<string> {
  const descendants = new Set<string>();
  const queue = [rootCode];

  while (queue.length > 0) {
    const current = queue.shift();
    if (!current) {
      continue;
    }
    for (const division of divisions) {
      if (division.parentCode === current && !descendants.has(division.code)) {
        descendants.add(division.code);
        queue.push(division.code);
      }
    }
  }

  return descendants;
}

export function getSubtreeMemberCount(
  divisions: DivisionItem[],
  divisionCode: string,
  directCounts: Map<string, number>,
): number {
  const descendants = getDescendantCodes(divisions, divisionCode);
  let total = directCounts.get(divisionCode) ?? 0;
  for (const code of descendants) {
    total += directCounts.get(code) ?? 0;
  }
  return total;
}

export function generateDivisionCode(
  name: string,
  existingCodes: Set<string>,
): string {
  const base =
    name
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 12) || "DIV";

  if (!existingCodes.has(base)) {
    return base;
  }
  let counter = 2;
  while (existingCodes.has(`${base}-${counter}`)) {
    counter += 1;
  }
  return `${base}-${counter}`;
}

export function toEmployeeHrefId(employeeCode: string): string {
  return employeeCode.replace(/^VCT-/, "emp-");
}
