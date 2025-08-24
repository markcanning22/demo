import { getLogger } from './logger';

describe('logger', () => {
  it('should work', () => {
    expect(getLogger()).toEqual('logger');
  });
});
