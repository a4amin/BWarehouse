import { execFileSync } from 'node:child_process';
const files=execFileSync('git',['diff','--cached','--name-only','--diff-filter=ACM'],{encoding:'utf8'}).trim().split('\n').filter(Boolean);
const secrets=['DATABASE_URL','AUTH_SECRET','CRON_SECRET','SMTP_PASSWORD'].map(key=>process.env[key]).filter(Boolean);
if(process.env.DATABASE_URL)secrets.push(decodeURIComponent(new URL(process.env.DATABASE_URL).password));
let failed=false;
for(const file of files){
  if(/^\.env(?!\.example$)/.test(file)){console.error(`Private environment file staged: ${file}`);failed=true;}
  const content=execFileSync('git',['show',`:${file}`],{maxBuffer:10000000});
  if(secrets.some(value=>value.length>=8&&content.includes(Buffer.from(value)))){console.error(`Secret detected in staged file: ${file}`);failed=true;}
}
if(failed)process.exit(1);
console.log(`Checked ${files.length} staged files: no supplied or generated secrets found.`);
