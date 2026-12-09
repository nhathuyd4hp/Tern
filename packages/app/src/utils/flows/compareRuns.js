const MAX_DEPTH = 8;
const MAX_CHANGES = 100;

const parsed = (data) => {
  if (typeof data !== 'string') return data;
  try {
    return JSON.parse(data);
  } catch {
    return data;
  }
};

// { 'data.user.id': '7', 'items[0]': '"a"' }: every leaf of a body by its path, as JSON text.
const leavesOf = (value, path = '', depth = 0, leaves = {}) => {
  const isBranch = value !== null && typeof value === 'object' && depth < MAX_DEPTH;
  if (!isBranch || Object.keys(value).length === 0) {
    leaves[path || '(body)'] = value === undefined ? undefined : JSON.stringify(value);
    return leaves;
  }
  Object.entries(value).forEach(([key, inner]) => {
    const step = Array.isArray(value) ? `[${key}]` : path ? `.${key}` : key;
    leavesOf(inner, `${path}${step}`, depth + 1, leaves);
  });
  return leaves;
};

const summaryOf = (result) => (result ? { status: result.status, exit: result.exit, duration: result.duration } : null);

/**
 * What changed between two runs, request by request, for every node that ran in either:
 * [{ nodeId, before, after, changes: [{ path, before, after }], same }] where before / after are { status, exit, duration }
 * (null when the node did not run) and the changes are the leaves of the response body that differ (JSON text, undefined when absent).
 */
export const compareRuns = (beforeResults, afterResults) => {
  const nodeIds = [...new Set([...Object.keys(afterResults), ...Object.keys(beforeResults)])];
  return nodeIds.map((nodeId) => {
    const before = beforeResults[nodeId];
    const after = afterResults[nodeId];
    const beforeLeaves = before?.response ? leavesOf(parsed(before.response.data)) : {};
    const afterLeaves = after?.response ? leavesOf(parsed(after.response.data)) : {};
    const changes = [...new Set([...Object.keys(beforeLeaves), ...Object.keys(afterLeaves)])]
      .filter((path) => beforeLeaves[path] !== afterLeaves[path])
      .slice(0, MAX_CHANGES)
      .map((path) => ({ path, before: beforeLeaves[path], after: afterLeaves[path] }));
    return {
      nodeId,
      before: summaryOf(before),
      after: summaryOf(after),
      changes,
      same: Boolean(before && after) && before.status === after.status && before.exit === after.exit && changes.length === 0
    };
  });
};
