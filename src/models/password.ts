import crypto from 'node:crypto';
import bcryptjs from 'bcryptjs';

import { NotFoundError } from '@/infra/errors';

async function hash(password: string) {
  const rounds = getNumberOfRounds();
  const pepperedPassword = applyPepper(password);

  return bcryptjs.hash(pepperedPassword, rounds);
}

async function compare(providedPassword: string, storedPassword: string) {
  const pepperedPassword = applyPepper(providedPassword);
  return bcryptjs.compare(pepperedPassword, storedPassword);
}

function getNumberOfRounds() {
  return process.env.NODE_ENV === 'production' ? 14 : 1;
}

function applyPepper(password: string) {
  const pepper = process.env.PASSWORD_PEPPER;

  if (!pepper) {
    throw new NotFoundError({
      action: 'Variável de ambiente "PASSWORD_PEPPER" não encontrada.',
    });
  }

  return crypto.createHmac('sha256', pepper).update(password).digest('hex');
}

export { hash, compare };
