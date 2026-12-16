import {cp,writeFile,rm,mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
const dir=resolve(process.argv[2]??'dist');if(![resolve('dist'),resolve('release-site')].includes(dir))throw Error('Use dist or release-site');
const sha=process.env.GITHUB_SHA??'local';if(!/^(local|[0-9a-f]{40})$/.test(sha))throw Error('Bad revision');
await rm(dir,{recursive:true,force:true});await mkdir(dir,{recursive:true});
for(const f of ['index.html','study.css','README.md','TEMPLATE.md','CHANGELOG.md','LICENSE','CONTRIBUTING.md','SECURITY.md','SUPPORT.md','CODE_OF_CONDUCT.md','MAINTAINERS.md','.node-version','docs','sitemap.xml','components'])await cp(f,dir+'/'+f,{recursive:true,filter:p=>!/\/test(?:\/|$)|\.test\.js$|\.d\.ts$/.test(p)});
await writeFile(dir+'/revision.txt',sha+'\n');await writeFile(dir+'/.nojekyll','');
