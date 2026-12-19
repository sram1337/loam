// Isolated synthetic process fixtures. No desktop, keyring or real service required.
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {mkdtempSync,mkdirSync,rmSync,readFileSync,writeFileSync} from 'node:fs';

const scripts=join(import.meta.dirname,'.apm','skills','loam-deck-building','scripts');

function mock() {
  const mode = process.env.CASE;
  const events = [];
  const fail=()=>process.exit(73);
  const user='fixture-local', password='fixture-private';
  // Never launch a handler from these fixtures, even on a machine with a live desktop.
  const child = process.getBuiltinModule('node:child_process');
  for (const fn of ['spawn','exec','execFile','execSync','execFileSync','fork']) child[fn] = fail;
  const host = {windows:'win32',mac:'darwin',linux:'linux',headless:'linux',unsupported:'other'}[mode];
  if (host) {
    Object.defineProperty(process,'platform',{value:host});
    if(host==='win32')process.env.SystemRoot='C:/Windows';
    if(mode==='headless')delete process.env.DISPLAY;
  }
  child.spawnSync = (file,args,options)=>{
    if(!['approved','open-fail','open-throw','open-timeout','standalone','windows','mac','linux'].includes(mode))fail();
    const url = 'https://archidekt.com/decks/456';
    if(args.at(-1)!==url || options.shell!==false || options.stdio!=='ignore' || options.timeout!==10000)fail();
    const sys = process.getBuiltinModule('node:path').win32.join(process.env.SystemRoot || 'C:/Windows','System32');
    if(process.platform==='win32') {
      if(file!==sys+'\\rundll32.exe' || args[0]!==sys+'\\url.dll,FileProtocolHandler' || args.length!==2)fail();
    } else if(args.length!==1 || file!==(process.platform==='darwin'?'/usr/bin/open':'/usr/bin/xdg-open'))fail();
    events.push('open');
    if(mode==='open-throw') throw Error('fixture-opener');
    if(mode==='open-timeout') return {status:null,error:Error('fixture-timeout')};
    return {status:mode==='open-fail'?1:0};
  };
  process.getBuiltinModule('node:module').syncBuiltinESMExports();
  globalThis.mode = mode;
  globalThis.Entry = class {
    constructor(service,account,opts) {
      if(service!=='Loam.Archidekt.v1'||account!=='default'||opts.linux.store!=='secret-service') fail();
      events.push('entry');
    }
    getPassword() {
      events.push('read');
      if(mode==='locked')throw Error('fixture-secret');
      if(mode==='corrupt')return 'fixture-malformed';
      if(['first','first-cancel','first-reject','empty'].includes(mode))return null;
      return JSON.stringify({v:1,user,password});
    }
    setPassword(raw) {
      events.push('save');
      if(raw!==JSON.stringify({v:1,user,password})) fail();
    }
    deleteCredential() { events.push('delete');return true; }
  };
  globalThis.promptCredentials = async (opts,verify)=>{
    if(opts.service!=='archidekt.com'||opts.application!=='Loam Deckbuilding Agent'||
       opts.mode!=='desktop'||opts.remember||opts.allowToolkitFallback)fail();
    events.push('dialog');
    if(mode==='cancel'||mode==='first-cancel')return {status:'cancelled'};
    if(mode==='no-ui')throw Error('fixture-error');
    return {status:await verify({username:user,password})?'accepted':'rejected'};
  };
  globalThis.fetch=async(url,opts)=>{
    if(opts.redirect!=='error'||!opts.signal||opts.headers['User-Agent']!=='Loam/1.3.3')fail();
    if(url==='https://archidekt.com/api/rest-auth/login/'&&opts.method==='POST'){
      events.push('login');
      if(opts.body!==JSON.stringify({username:user,password})||opts.headers.Authorization)fail();
      if(mode==='reject'||mode==='first-reject')return new Response('fixture-private',{status:401});
      if(mode==='offline')throw Error('fixture-transport');
      return Response.json({access_token:'fixture-grant'});
    }
    if(mode==='anonymous'?opts.headers.Authorization:opts.headers.Authorization!=='JWT fixture-grant')fail();
    if(url==='https://archidekt.com/api/decks/123/'&&opts.method==='GET'){
      events.push('deck');
      return Response.json({id:123,name:'Synthetic',deckFormat:3,cards:[],categories:[]});
    }
    if(url==='https://archidekt.com/api/decks/v2/'&&opts.method==='POST'){
      events.push('create');
      if(mode==='create-reject')return new Response('fixture-error',{status:403});
      if(mode==='create-unknown')throw Error('fixture-unknown');
      if(mode==='create-bad-id')return Response.json({id:'456'});
      if(mode==='create-invalid')return Response.json({id:0});
      return Response.json({id:456,url:'https://ignored.invalid/'});
    }
    fail();
  };
  process.on('beforeExit',()=>{if(events.join(',')!==process.env.EVENTS)process.exitCode=74;});
}

test('Archidekt setup, returning user, protected reads and exact write consent',()=>{
  const home=mkdtempSync(join(tmpdir(),'loam-account-test-'));
  try {
    const mockPath=join(home,'fake.mjs');
    writeFileSync(mockPath,'('+mock.toString()+')();');
    const cmd='archidekt-account.mjs', read='archidekt-read.ts', create='archidekt-create.ts';
    const run=(script,args,mode,events,exit=0)=>{
      const result=spawnSync(process.execPath,['--import',pathToFileURL(mockPath).href,join(scripts,script),...args.split(' ')],{
        cwd:home,encoding:'utf8',timeout:10000,env:{HOME:home,USERPROFILE:home,SystemRoot:process.env.SystemRoot??'',DISPLAY:':fixture',CASE:mode,EVENTS:events}
      });
      assert.doesNotMatch(result.stdout+result.stderr,/fixture-/);
      assert.equal(result.status,exit,script+' '+mode+' status '+result.status);
      return JSON.parse(exit?result.stderr:result.stdout);
    };
    assert.equal(run(cmd,'status','absent','').status,'not-installed');
    const meta=['package.json','package-lock.json'].map(file=>readFileSync(join(scripts,'account',file)));
    const digest=createHash('sha256').update(meta[0]).update(meta[1]).digest('hex');
    const runtime=join(home,'.loam','archidekt-runtime',digest);
    mkdirSync(runtime,{recursive:true});
    writeFileSync(join(runtime,'package.json'),meta[0]);
    writeFileSync(join(runtime,'package-lock.json'),meta[1]);
    const lock=JSON.parse(meta[1]);
    for(const [name,source] of [
      ['@napi-rs/keyring','export const Entry=globalThis.Entry;'],
      ['native-credential-prompt','export const promptCredentials=globalThis.promptCredentials;'],
      ['koffi','if(globalThis.mode==="noexec")throw Error("fixture-library"); export default {load(){}};']
    ]) {
      const dir=join(runtime,'node_modules',name);
      mkdirSync(dir,{recursive:true});
      writeFileSync(join(dir,'package.json'),JSON.stringify({type:'module',name,version:lock.packages['node_modules/'+name].version,main:'index.js'}));
      writeFileSync(join(dir,'index.js'),source);
    }
    for (const [action,mode,events,status] of [
      ['prepare','install','','ready'], ['status','empty','entry,read','missing'],
      ['status','saved','entry,read','saved'], ['connect','first','entry,read,dialog,login,read,save','connected'],
      ['connect','return','entry,read,entry,read,login','verified'],
      ['connect','first-cancel','entry,read,dialog','cancelled'],
      ['reconnect','cancel','entry,dialog','cancelled'], ['reconnect','new','entry,dialog,login,save','connected'],
      ['check','return','entry,entry,read,login','verified'], ['forget','delete','entry,delete','forgotten']
    ]) assert.equal(run(cmd,action,mode,events).status,status);
    for (const [action,mode,events] of [
      ['connect','first-reject','entry,read,dialog,login'],
      ['reconnect','reject','entry,dialog,login'], ['reconnect','offline','entry,dialog,login'],
      ['reconnect','no-ui','entry,dialog'], ['check','corrupt','entry,entry,read'],
      ['prepare','noexec',''],['status','locked','entry,read']
    ]) assert.ok(run(cmd,action,mode,events,1).error);
    run(cmd,'connect --invalid','invalid','',2);
    assert.equal(run(read,'get 123','anonymous','deck').id,123);
    assert.equal(run(read,'get 123 --auth-vault','private','entry,read,login,deck').id,123);
    const publicReview=run('scorecard.ts','--archidekt 123 --live','anonymous','deck');
    const privateReview=run('scorecard.ts','--archidekt 123 --live --auth-vault','private','entry,read,login,deck');
    assert.equal(publicReview.source,'archidekt');
    assert.deepEqual(privateReview,publicReview);
    for (const operation of ['get other --auth-vault','sync folder --auth-vault','cache 123 --auth-vault'])
      run(read,operation,'bad','',1);
    assert.equal(run(create,'Synthetic --dry-run','preview','').dryRun,true);
    for(const operation of ['Synthetic --auth-vault','Synthetic --confirm-write','Synthetic --dry-run --auth-vault',
        'Synthetic --confirm-write --auth-vault --auth-vault','Synthetic --fixture-private'])
      run(create,operation,'bad','',1);
    const confirmed='Synthetic --auth-vault --confirm-write';
    const url='https://archidekt.com/decks/456';
    const opener='archidekt-open.ts';
    const created='entry,read,login,create';
    for (const mode of ['approved','open-fail','open-timeout','open-throw']) {
      const result=run(create,confirmed,mode,created+',open');
      assert.equal(result.success,true);
      assert.equal(result.empty,true);
      assert.equal(result.url,url);
      assert.equal(result.deckId,456);
      assert.equal(result.openStatus,mode==='approved'?'requested':'failed');
    }
    const skipped=run(create,confirmed+' --no-open','opt-out',created);
    assert.equal(skipped.openStatus,'skipped');
    assert.equal(skipped.url,url);
    assert.equal(run(create,'Synthetic --dry-run --no-open','preview','').openAfterCreation,false);
    run(create,confirmed+' --no-open --no-open','invalid','',1);
    run(create,confirmed,'reject','entry,read,login',1);
    for (const mode of ['create-reject','create-unknown','create-bad-id','create-invalid'])
      assert.match(run(create,confirmed,mode,created,1).error,/may have changed/);
    assert.deepEqual(run(opener,'456','standalone','open'),{deckId:456,url,openStatus:'requested'});
    assert.deepEqual(run(opener,'456','open-fail','open'),{deckId:456,url,openStatus:'failed'});
    for (const host of ['windows','mac','linux'])
      assert.deepEqual(run(opener,'456',host,'open'),{deckId:456,url,openStatus:'requested'});
    for (const host of ['headless','unsupported'])
      assert.deepEqual(run(opener,'456',host,''),{deckId:456,url,openStatus:'failed'});
    for (const input of ['0','-1','01','1.5','1e3','9007199254740992',url,'456;other','456 123','--help'])
      run(opener,input,'invalid','',1);
  } finally {rmSync(home,{recursive:true,force:true});}
});
