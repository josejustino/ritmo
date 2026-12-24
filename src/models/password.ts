import bcryptjs from 'bcryptjs';

async function hash(password: string) {
  const rounds = getNumberOfRounds();
  return bcryptjs.hash(password, rounds);
}

async function compare(providedPassword: string, storedPassword: string) {
  return bcryptjs.compare(providedPassword, storedPassword);
}

function getNumberOfRounds() {
  return process.env.NODE_ENV === 'production' ? 14 : 1;
}

export { hash, compare };
