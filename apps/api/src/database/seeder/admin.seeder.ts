import { hash } from 'bcryptjs';
import { AppDataSource } from '../data-source.js';
import { User } from '../entities/user.entity.js';

export class AdminSeeder {
  async run(): Promise<void> {
    const email = process.env.SEED_ADMIN_EMAIL ?? 'admin@period-track.local';
    const password = process.env.SEED_ADMIN_PASSWORD;
    if (!password || password.length < 8) {
      throw new Error('SEED_ADMIN_PASSWORD must be set (minimum 8 characters)');
    }

    const password_hash = await hash(password, 10);

    const userRepo = AppDataSource.getRepository(User);
    let user = await userRepo.findOne({ where: { email } });
    if (!user) {
      user = await userRepo.save(userRepo.create({ email, password_hash }));
      console.log(`Admin user seeded: ${user.email}`);
    } else {
      console.log(`Admin user already exists: ${user.email}`);
    }
  }
}