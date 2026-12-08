import { spawn, spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const backendDir = resolve(rootDir, 'backend');
const frontendDir = resolve(rootDir, 'frontend');

function ensureInstalled(name, dir) {
  if (!existsSync(resolve(dir, 'node_modules'))) {
    console.log(`\n📦 [StudyAI] node_modules ausente em ./${name} — instalando automaticamente...`);
    const res = spawnSync('npm', ['install'], {
      cwd: dir,
      stdio: 'inherit',
      shell: true,
    });
    if (res.status !== 0) {
      console.error(`❌ Falha ao instalar dependências em ./${name}`);
      process.exit(res.status ?? 1);
    }
  }
}

function parseSimpleEnv(filePath) {
  const out = {};
  if (!existsSync(filePath)) return out;
  const lines = readFileSync(filePath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const k = trimmed.slice(0, eqIdx).trim();
    const v = trimmed.slice(eqIdx + 1).trim().replace(/^['"]+|['"]+$/g, '');
    out[k] = v;
  }
  return out;
}

// 1. Auto-install backend/frontend dependencies if missing
ensureInstalled('backend', backendDir);
ensureInstalled('frontend', frontendDir);

// 2. Ensure backend/.env exists
const rootEnv = resolve(rootDir, '.env');
const backendEnv = resolve(backendDir, '.env');
const backendEnvExample = resolve(backendDir, '.env.example');
if (!existsSync(backendEnv) && existsSync(backendEnvExample)) {
  copyFileSync(backendEnvExample, backendEnv);
  console.log('⚙️  [StudyAI] Arquivo backend/.env criado a partir de .env.example');
}

// 3. Keep frontend/.env synchronized with SUPABASE_URL & SUPABASE_ANON_KEY from backend/.env (or root .env)
const mergedEnv = { ...parseSimpleEnv(rootEnv), ...parseSimpleEnv(backendEnv) };
const supaUrl = (mergedEnv.SUPABASE_URL || mergedEnv.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
const supaAnon =
  mergedEnv.SUPABASE_ANON_KEY ||
  mergedEnv.SUPABASE_PUBLISHABLE_KEY ||
  mergedEnv.VITE_SUPABASE_ANON_KEY ||
  '';

if (supaUrl && supaAnon) {
  const frontendEnvPath = resolve(frontendDir, '.env');
  const nextFrontendEnv = [
    'VITE_API_BASE_URL=',
    `VITE_SUPABASE_URL=${supaUrl}`,
    `VITE_SUPABASE_ANON_KEY=${supaAnon}`,
    '',
  ].join('\n');
  writeFileSync(frontendEnvPath, nextFrontendEnv, 'utf8');
}

console.log('\n🚀 [StudyAI Full-Stack] Iniciando Backend (porta 3001) + Frontend (porta 5173)...\n');

const backendProc = spawn('npm', ['run', 'dev'], {
  cwd: backendDir,
  stdio: 'inherit',
  shell: true,
});

const frontendProc = spawn('npm', ['run', 'dev'], {
  cwd: frontendDir,
  stdio: 'inherit',
  shell: true,
});

function shutdown() {
  backendProc.kill('SIGTERM');
  frontendProc.kill('SIGTERM');
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

backendProc.on('exit', (code) => {
  if (code && code !== 0) {
    console.error(`[StudyAI] Backend encerrou com código ${code}`);
  }
});

frontendProc.on('exit', (code) => {
  if (code && code !== 0) {
    console.error(`[StudyAI] Frontend encerrou com código ${code}`);
    backendProc.kill('SIGTERM');
    process.exit(code);
  }
});
