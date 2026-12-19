import { AppDataSource } from '../data-source.js';
import { Seeder } from './seeder.interface.js';
import { AdminSeeder } from './admin.seeder.js';

const seeders: Record<string, () => Seeder> = {
  admin: () => new AdminSeeder(),
};

async function run(target?: string): Promise<void> {
  await AppDataSource.initialize();
  try {
    const selected = target ? [target] : Object.keys(seeders);
    for (const key of selected) {
      const factory = seeders[key];
      if (!factory) {
        throw new Error(
          `Unknown seeder: ${key}. Available: ${Object.keys(seeders).join(', ')}`,
        );
      }
      await factory().run();
    }
  } finally {
    await AppDataSource.destroy();
  }
}

const target = process.argv[2];

run(target)
  .then(() => {
    console.log('done.');
    process.exit(0);
  })
  .catch((error) => {
    console.error(
      'failed',
      error instanceof Error ? error.stack : String(error),
    );
    process.exit(1);
  });