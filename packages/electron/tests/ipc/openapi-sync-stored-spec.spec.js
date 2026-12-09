const fs = require('fs');
const os = require('os');
const path = require('path');

const mockUserData = fs.mkdtempSync(path.join(os.tmpdir(), 'tern-userdata-'));
jest.mock('electron', () => ({
  ipcMain: { handle: jest.fn(), on: jest.fn() },
  app: { getPath: jest.fn(() => mockUserData), getVersion: jest.fn(() => '1.0.0') }
}));

const { storedSpecForRequest, _test } = require('../../src/ipc/openapi-sync');

describe('storedSpecForRequest', () => {
  const application = path.join(os.tmpdir(), 'Apps', 'Shop');
  const specs = path.join(mockUserData, 'specs');

  beforeAll(() => {
    fs.mkdirSync(specs, { recursive: true });
    fs.writeFileSync(path.join(specs, 'whole.json'), JSON.stringify({ openapi: '3.0.0', info: { title: 'whole' } }));
    fs.writeFileSync(path.join(specs, 'users.yaml'), 'openapi: 3.0.0\ninfo:\n  title: users\n');
    fs.writeFileSync(path.join(specs, 'metadata.json'), JSON.stringify({
      [_test.specKey(application)]: [{ filename: 'whole.json' }, { filename: 'users.yaml', folder: 'Users' }, { filename: 'gone.json', folder: 'Gone' }]
    }));
  });

  const titleFor = (...segments) => storedSpecForRequest(application, path.join(application, ...segments))?.info.title;

  it('reads the spec of the deepest sync folder that holds the request, else the one of the whole application', () => {
    expect(titleFor('Users', 'get-user.yml')).toBe('users');
    expect(titleFor('Users', 'Admin', 'list.yml')).toBe('users');
    expect(titleFor('UsersOld', 'list.yml')).toBe('whole');
    expect(titleFor('orders.yml')).toBe('whole');
  });

  it('finds nothing outside the application, or when the spec file is gone', () => {
    expect(storedSpecForRequest(application, path.join(os.tmpdir(), 'elsewhere.yml'))).toBeNull();
    expect(storedSpecForRequest(application, undefined)).toBeNull();
    fs.writeFileSync(path.join(specs, 'metadata.json'), JSON.stringify({ [_test.specKey(application)]: [{ filename: 'gone.json' }] }));
    expect(titleFor('orders.yml')).toBeUndefined();
  });
});
