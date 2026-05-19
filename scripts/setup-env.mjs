import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';

const dockerMode = process.argv.includes('--docker');

const files = [
  ['backend/.env.example', 'backend/.env'],
  ['frontend/.env.example', 'frontend/.env']
];

function ensureMongoEnv(target, docker = false) {
  let contents = readFileSync(target, 'utf8');
  const mongoUri = 'MONGO_URI=mongodb://127.0.0.1:27017/gympro_manager';
  if (/^MONGO_URI=.*$/m.test(contents)) {
    if (docker) contents = contents.replace(/^MONGO_URI=.*$/m, mongoUri);
  } else {
    contents = `${contents.trimEnd()}\n${mongoUri}\n`;
  }
  writeFileSync(target, contents);
}

for (const [source, target] of files) {
  if (existsSync(target)) {
    if (dockerMode && target === 'backend/.env') {
      ensureMongoEnv(target, true);
      console.log(`updated ${target} for Docker MongoDB`);
      continue;
    }
    if (target === 'backend/.env') ensureMongoEnv(target);
    console.log(`${target} already exists`);
    continue;
  }
  copyFileSync(source, target);
  if (target === 'backend/.env') ensureMongoEnv(target, dockerMode);
  console.log(`created ${target}`);
}
