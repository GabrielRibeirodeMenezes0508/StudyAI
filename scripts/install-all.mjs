import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function installDir(folder) {
  const target = resolve(rootDir, folder);
  console.log(`\n📦 [StudyAI] Instalando dependências em ./${folder} ...`);
  const result = spawnSync('npm', ['install'], {
    cwd: target,
    stdio: 'inherit',
    shell: true,
  });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

installDir('backend');
installDir('frontend');
console.log('\n✅ [StudyAI] Todas as dependências (backend + frontend) foram instaladas com sucesso!\n');
