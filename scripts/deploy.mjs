// Run explicitly with npm run deploy. The user's checkout, index, and current
// branch are never switched or replaced. Only whitelisted build files go live.
import { execFileSync } from 'node:child_process'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import assert from 'node:assert/strict'

const git = (...args)=>execFileSync('git',args,{ encoding:'utf8' }).trim()
const source = git('rev-parse','HEAD')
const branch = 'refs/heads/gh-pages'
const version = JSON.parse(readFileSync('package.json','utf8')).version
const origin = git('remote','get-url','origin')
assert.match(origin, /^(git@github\.com:|https:\/\/github\.com\/)[a-zA-Z0-9_.-]+\/grow-ui(?:\.git)?$/)
assert.equal(git('status','--porcelain'),'','Commit changes before deploying the release.')
execFileSync(process.execPath,['scripts/build.mjs'],{stdio:'inherit'})
execFileSync(process.execPath,['scripts/size.mjs'],{stdio:'inherit'})

const allowed = [
  /^\.nojekyll$/, /^index\.html$/, /^(?:style|tokens)\.css$/, /^tokens\.json$/,
  /^(?:app|catalog|grow-ui|motion|spring|sources|theme|button|overlays|icon|segmented|layout|fields|code|bloom)\.js$/,
  /^[a-z-]+\.d\.ts$/, /^reading\/(?:[a-z-]+\d*\.html|index\.json|sources\.json|search\.json)$/,
  /^assets\/(?:manrope-OFL\.txt|manrope\.woff2|github\.svg|sprout\.svg)$/,
  /^native\/(?:GrowTokens\.(?:kt|swift)|grow_tokens\.dart)$/
]
function makeTree(dir='') {
  const lines=[]
  for (const entry of readdirSync(join('public',dir),{withFileTypes:true})) {
    const file=dir+entry.name
    if (entry.isDirectory() && ['assets','native','reading'].includes(file)) {
      lines.push('040000 tree '+makeTree(file+'/')+'\t'+entry.name)
    } else if (entry.isFile() && (file==='grow-ui-'+version+'.tgz'||allowed.some(re=>re.test(file)))) {
      const id=git('hash-object','-w','--','public/'+file)
      lines.push('100644 blob '+id+'\t'+entry.name)
    } else if (entry.name!=='.DS_Store') throw Error('Unexpected build artifact '+file)
  }
  return execFileSync('git',['mktree'],{input:lines.join('\n')+'\n',encoding:'utf8'}).trim()
}
for (const file of ['index.html','grow-ui.js','grow-ui-'+version+'.tgz','reading/guide.html','bloom.js'])
  assert.ok(statSync(join('public',file)).size>0)
const tree=makeTree()
const head=git('ls-remote','origin',branch).split(/\s+/)[0]
if(head) {
  git('fetch','--quiet','--no-tags','origin',branch)
  if (git('rev-parse',head+'^{tree}')===tree) {
    console.log('Already published',head)
    process.exit(0)
  }
}
const commit=git('commit-tree',tree,...(head?['-p',head]:[]),'-m','Publish grow-ui '+version+' from '+source.slice(0,10))
git('push','origin',commit+':'+branch)
console.log('Published',commit)
