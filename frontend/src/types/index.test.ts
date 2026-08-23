import { describe, expect, it } from 'vitest';
import type { User } from './index';

describe('tipos do frontend', () => {
  it('representa uma usuária pública', () => {
    const user: User = { id: 1, nome: 'Danyelle Amarante', email: 'danyelle@conecta.dev' };
    expect(user.email).toContain('@conecta.dev');
  });
});
