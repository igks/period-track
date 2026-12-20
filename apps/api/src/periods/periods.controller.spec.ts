import { MODULE_METADATA } from '@nestjs/common/constants';
import { AppModule } from '../app.module.js';
import { PeriodsModule } from './periods.module.js';

describe('P4-1 periods module', () => {
  it('registers PeriodsModule in AppModule imports', () => {
    const imports = Reflect.getMetadata(MODULE_METADATA.IMPORTS, AppModule);
    expect(imports).toContain(PeriodsModule);
  });
});
