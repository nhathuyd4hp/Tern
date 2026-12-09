import { parseDataFile } from './dataFile';

describe('parseDataFile', () => {
  it('reads a CSV whose first line names the columns, with quoted fields', () => {
    const text = '﻿user,note\r\nann,"hi, there"\r\n\r\nbob,"say ""yes""\nthen go"\nzoe\n';
    expect(parseDataFile(text, 'users.csv')).toEqual([
      { user: 'ann', note: 'hi, there' },
      { user: 'bob', note: 'say "yes"\nthen go' },
      { user: 'zoe', note: '' }
    ]);
  });

  it('reads a JSON list of objects, any value as text', () => {
    expect(parseDataFile('[{"id":1,"tags":["a"],"name":"x","none":null}]', 'rows.JSON')).toEqual([{ id: '1', tags: '["a"]', name: 'x', none: '' }]);
  });

  it('says what is wrong with a file it cannot use', () => {
    expect(() => parseDataFile('{"id":1}', 'rows.json')).toThrow('The file must hold a list of objects, one per run');
    expect(() => parseDataFile('a,b\n"open', 'rows.csv')).toThrow('A quoted field is never closed');
    expect(() => parseDataFile('a,,c\n1,2,3', 'rows.csv')).toThrow('Every column of the first line needs a name');
    expect(() => parseDataFile('only,header\n', 'rows.csv')).toThrow('The file has no rows');
    expect(() => parseDataFile('[]', 'rows.json')).toThrow('The file has no rows');
  });
});
