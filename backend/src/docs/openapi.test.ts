import { describe, expect, it } from 'vitest';
import { openApiSpec } from './openapi';

describe('openapi', () => {
  it('usa o título Conecta API e o header x-user-id', () => {
    expect(openApiSpec.info.title).toBe('Conecta API');
    expect(openApiSpec.components.securitySchemes.UserId.name).toBe('x-user-id');
    expect(openApiSpec.paths['/grupos/{id}/eventos'].get).toBeDefined();
    expect(openApiSpec.paths['/grupos/{id}/eventos'].post).toBeDefined();
    expect(openApiSpec.paths['/grupos/{id}'].put).toBeDefined();
  });
});
