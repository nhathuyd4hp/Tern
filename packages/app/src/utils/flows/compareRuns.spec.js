import { compareRuns } from './compareRuns';

const ran = (status, exit, data) => ({ status, exit, duration: 10, response: { status: Number(exit), data } });

describe('compareRuns', () => {
  it('lists, request by request, the status and the leaves of the body that changed', () => {
    const before = {
      login: ran('passed', '200', { token: 'a', user: { id: 1, roles: ['x'] } }),
      list: ran('passed', '200', '{"items":[1,2]}'),
      gone: ran('passed', '200', {})
    };
    const after = {
      login: ran('passed', '200', { token: 'b', user: { id: 1, roles: ['x', 'y'] } }),
      list: ran('passed', '200', { items: [1, 2] }),
      fresh: ran('failed', '500', 'oops')
    };

    expect(compareRuns(before, after)).toEqual([
      {
        nodeId: 'login',
        before: { status: 'passed', exit: '200', duration: 10 },
        after: { status: 'passed', exit: '200', duration: 10 },
        changes: [{ path: 'token', before: '"a"', after: '"b"' }, { path: 'user.roles[1]', before: undefined, after: '"y"' }],
        same: false
      },
      { nodeId: 'list', before: expect.any(Object), after: expect.any(Object), changes: [], same: true },
      { nodeId: 'fresh', before: null, after: { status: 'failed', exit: '500', duration: 10 }, changes: [{ path: '(body)', before: undefined, after: '"oops"' }], same: false },
      { nodeId: 'gone', before: expect.any(Object), after: null, changes: [{ path: '(body)', before: '{}', after: undefined }], same: false }
    ]);
  });
});
