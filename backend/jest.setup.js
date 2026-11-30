// Configura o ambiente ANTES dos testes
require('dotenv').config();
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_secret_key';

// SEGURANÇA: os testes fazem deleteMany() nas tabelas. Só rodam em banco de teste.
const dbUrl = process.env.TEST_DATABASE_URL || process.env.DATABASE_URL || '';
if (!/test/i.test(dbUrl)) {
  throw new Error(
    'Os testes só rodam em um banco com "test" no nome. Defina TEST_DATABASE_URL ' +
      '(ex.: postgresql://postgres:postgres@localhost:5432/taskmanager_test).'
  );
}
// o Prisma CLI lê DATABASE_URL: aponta para o banco de teste
process.env.DATABASE_URL = dbUrl;

const { execSync } = require('child_process');
try {
  execSync('npx prisma migrate deploy', { stdio: 'inherit' });
} catch (e) {
  // sem migrations aplicáveis: cria as tabelas direto do schema (só em banco de teste)
  execSync('npx prisma db push --force-reset', { stdio: 'inherit' });
}
