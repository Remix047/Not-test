const CFG={chain:8453,wc:'aff0f88e0486a302d87e91640bc25aad',tok:'0xd4cfd1fe8a5504d71f1ec283502f1b558c11b44d',air:'0x5eec75060130ff46905b69a0d6dea83fcc389ecc',defRef:'',
rpcs:['https://base-rpc.publicnode.com','https://mainnet.base.org','https://base.drpc.org','https://1rpc.io/base']};
const $=s=>document.querySelector(s),E=ethers,TOK=E.getAddress(CFG.tok),AIR=E.getAddress(CFG.air);
const rp=new E.FallbackProvider(CFG.rpcs.map((u,i)=>({provider:new E.JsonRpcProvider(u,CFG.chain,{staticNetwork:true,batchMaxCount:1}),priority:i+1,weight:1,stallTimeout:2500})),CFG.chain,{quorum:1});
const AABI=['function CLAIM_AMOUNT() view returns (uint256)','function ETH_AMOUNT() view returns (uint256)','function MAX_TOKENS_FOR_CLAIM() view returns (uint256)','function MAX_TOKENS_FOR_REFERRALS() view returns (uint256)','function REFERRAL_AMOUNT() view returns (uint256)','function claimedForReferrals() view returns (uint256)','function claimedForUsers() view returns (uint256)','function getReferrals(address referrer) view returns (address[])','function hasReferred(address referrer,address referee) view returns (bool)','function owner() view returns (address)','function referrals(address referrer,uint256 index) view returns (address)','function rewards(address user) view returns (uint256)','function token() view returns (address)','function totalClaimedByUser(address user) view returns (uint256)','function claim(address referrer) payable','function claimRewards()','function withdrawEther()','function transferOwnership(address newOwner)','function renounceOwnership()'];
const TABI=['function name() view returns (string)','function symbol() view returns (string)','function decimals() view returns (uint8)','function totalSupply() view returns (uint256)','function balanceOf(address account) view returns (uint256)','function allowance(address owner,address spender) view returns (uint256)','function owner() view returns (address)','function endpoint() view returns (address)','function sharedDecimals() view returns (uint8)','function approvalRequired() pure returns (bool)','function transfer(address to,uint256 amount)','function approve(address spender,uint256 amount)','function transferFrom(address from,address to,uint256 amount)','function increaseAllowance(address spender,uint256 addedValue)','function decreaseAllowance(address spender,uint256 subtractedValue)','function transferOwnership(address newOwner)','function renounceOwnership()'];
AABI.push('event Referred(address indexed referrer,address indexed referee)','event RewardClaimed(address indexed user,uint256 amount)');const A=new E.Contract(AIR,AABI,rp),T=new E.Contract(TOK,TABI,rp);
let eth=null,me=null,bp=null,G={};
const f=v=>Number(E.formatUnits(v,18)).toLocaleString('en',{maximumFractionDigits:4}),sh=a=>a.slice(0,6)+'…'+a.slice(-4);
/* errors: every failure is translated into a clear cause; technical detail only goes to the console */
class Aviso extends Error{}
const detalle=e=>{const out=[],seen=new Set();(function ver(o,n){if(o==null||n>5)return;if(typeof o==='string'){out.push(o);return}if(typeof o!=='object'||seen.has(o))return;seen.add(o);for(const k of['code','reason','shortMessage','message','details','data','error','info','cause','originalError'])ver(o[k],n+1);if(typeof o.code==='number')out.push('code:'+o.code)})(e,0);return out.join(' | ')};
const err=e=>{if(e instanceof Aviso)return e.message;console.error(e);const m=detalle(e).toLowerCase(),has=r=>r.test(m);
 if(has(/action_rejected|code:4001|user rejected|user denied|rejected by user|request rejected|user cancel/))return 'You rejected the request in your wallet.';
 if(has(/insufficient funds|insufficient_funds|insufficient balance for|exceeds (the )?balance|gas required exceeds allowance/))return 'You do not have enough ETH on Base to cover the cost and gas. Top up your wallet and try again.';
 if(has(/code:-32002|already pending|already processing/))return 'Your wallet already has a pending request. Open it and approve or reject it.';
 if(has(/code:4100|unauthorized|not been authorized/))return 'Your wallet has not authorized this page. Disconnect it and connect again.';
 if(has(/code:4902|unrecognized chain|wrong network|chain mismatch|unsupported chain|network changed/))return 'Your wallet is not on the Base network. Switch to Base and try again.';
 if(has(/session|disconnected|code:4900|code:4901/))return 'The connection to your wallet was lost. Disconnect it and connect again.';
 if(has(/nonce|replacement fee|underpriced|already known/))return 'You have an earlier transaction pending. Wait for it to confirm or cancel it in your wallet.';
 if(has(/call_exception|execution reverted/)){const r=e?.reason||e?.revert?.args?.[0];return 'The contract rejected the operation'+(r?': “'+String(r).slice(0,120)+'”':'. Check that you meet the claim conditions.')}
 if(has(/network_error|server_error|timeout|failed to fetch|429|rate limit|could not coalesce|missing response/))return 'We could not reach the Base network. Check your internet connection and try again in a few seconds.';
 return 'Your wallet could not process the operation. Make sure you are on the Base network and have ETH for gas, then try again.'};
/* pre-check before asking for a signature: simulate the call and compare the balance with cost + gas */
async function precheck(metodo,args,value){const o={from:me,value},eth4=v=>Number(E.formatEther(v)).toFixed(6)+' ETH';
 const bal=await rp.getBalance(me);
 if(bal<value)throw new Aviso('You do not have enough ETH: the claim costs '+eth4(value)+' plus gas and you have '+eth4(bal)+' on Base.');
 if(bal===0n)throw new Aviso('You have no ETH on Base to pay for gas.');
 await A[metodo].staticCall(...args,o);
 const[gas,fee]=await Promise.all([A[metodo].estimateGas(...args,o),rp.getFeeData()]);
 const total=value+gas*(fee.maxFeePerGas??fee.gasPrice??0n)*12n/10n;
 if(bal<total)throw new Aviso('You are short on ETH for gas: you need about '+eth4(total)+' and you have '+eth4(bal)+'.')}
function toast(m,h){const t=document.createElement('div');t.className='t';t.textContent=m+' ';if(h){const a=document.createElement('a');a.href='https://basescan.org/tx/'+h;a.target='_blank';a.rel='noopener';a.textContent='view on BaseScan';t.append(a)}$('#toast').append(t);setTimeout(()=>t.remove(),9000)}
const run=async(b,fn)=>{b.disabled=true;try{await fn()}catch(e){toast(err(e))}finally{b.disabled=false}};
/* 3D coin */
const coin=$('#coin'),sc=$('#scene');let fl=0;
for(let z=-9;z<=9;z+=1.5){const i=document.createElement('i');i.className='edge';i.style.transform=`translateZ(${z}px)`;coin.prepend(i)}
$('#bk').src=$('#fr').src;$('#oi').src=$('#nl').src;{const ic=document.createElement('link');ic.rel='icon';ic.href=$('#nl').src;document.head.append(ic)}
const flip=()=>{fl+=180;coin.style.setProperty('--fl',fl+'deg')};
sc.onclick=flip;sc.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();flip()}};
sc.onpointermove=e=>{const r=sc.getBoundingClientRect();coin.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*30-14+'deg');coin.style.setProperty('--rx',-((e.clientY-r.top)/r.height-.5)*24+'deg')};
sc.onpointerleave=()=>{coin.style.removeProperty('--ry');coin.style.removeProperty('--rx')};
if(!matchMedia('(prefers-reduced-motion:reduce)').matches)setInterval(flip,7000);

/* wallet: WalletConnect + EIP-6963 + injected wallet */
const wallets=[];addEventListener('eip6963:announceProvider',e=>{if(!wallets.some(w=>w.info.uuid===e.detail.info.uuid))wallets.push(e.detail)});dispatchEvent(new Event('eip6963:requestProvider'));
let wcp=null;
async function wcInit(){if(wcp)return wcp;
 const m=window['@walletconnect/ethereum-provider']||window.WalletConnectEthereumProvider;let EP=m&&(m.EthereumProvider||m.default?.EthereumProvider||m.default||m);
 if(!EP?.init){const x=await import('https://esm.sh/@walletconnect/ethereum-provider@2.17.0');EP=x.EthereumProvider||x.default?.EthereumProvider||x.default}
 wcp=await EP.init({projectId:CFG.wc,optionalChains:[CFG.chain],showQrModal:true,rpcMap:{[CFG.chain]:CFG.rpcs[0]},
  metadata:{name:'Not Eligible ($NOT)',description:'Claim $NOT on Base',url:location.origin.startsWith('http')?location.origin:'https://noteligible.vip',icons:[]}});return wcp}
function pick(){return new Promise(res=>{const b=$('#wl');b.textContent='';
 const add=(name,icon,w)=>{const x=document.createElement('button');x.className='btn';if(icon){const i=document.createElement('img');i.src=icon;i.alt='';i.width=i.height=22;i.style.cssText='vertical-align:middle;margin-right:8px;border-radius:6px';x.append(i)}x.append(name);x.onclick=()=>{wd.close();res(w)};b.append(x)};
 wallets.forEach(w=>add(w.info.name,w.info.icon,{kind:'inj',name:w.info.name,provider:w.provider}));
 if(!wallets.length&&window.ethereum)add('Browser wallet',null,{kind:'inj',name:'Browser wallet',provider:window.ethereum});
 add('WalletConnect · all wallets and mobile',null,{kind:'wc'});wd.onclose=()=>res(null);wd.showModal()})}
async function ensureChain(){const id=await eth.request({method:'eth_chainId'});if(parseInt(id,16)===CFG.chain)return;
 try{await eth.request({method:'wallet_switchEthereumChain',params:[{chainId:'0x2105'}]})}catch(e){if(e.code===4902||/unrecognized/i.test(e.message||''))await eth.request({method:'wallet_addEthereumChain',params:[{chainId:'0x2105',chainName:'Base',nativeCurrency:{name:'Ether',symbol:'ETH',decimals:18},rpcUrls:['https://mainnet.base.org'],blockExplorerUrls:['https://basescan.org']}]});else throw e}
 if(parseInt(await eth.request({method:'eth_chainId'}),16)!==CFG.chain)throw new Aviso('Switch your wallet to the Base network to continue.')}
const lsGet=k=>{try{return localStorage.getItem(k)}catch{return null}},lsSet=(k,v)=>{try{localStorage.setItem(k,v)}catch{}},lsDel=k=>{try{localStorage.removeItem(k)}catch{}};
const mensajeFirma=a=>['Welcome to Not Eligible ($NOT) 🦥','All humans are eligible.','',
 'Please sign this message to verify that you own this wallet and connect it to the site.','',
 'What this signature does NOT do:','- It does not send a transaction or cost any gas.','- It does not move, spend or approve any of your tokens or ETH.','- It never asks for your seed phrase or private key.','',
 'Official domain: noteligible.vip','Requested by: '+location.host,'Wallet: '+a,'Network: Base (Chain ID 8453)','Nonce: '+E.hexlify(E.randomBytes(16)).slice(2),'Issued at: '+new Date().toISOString(),'',
 'Only sign if your browser shows https://noteligible.vip'].join('\n');
async function firmar(p,a){const msg=mensajeFirma(a);
 const sig=await p.request({method:'personal_sign',params:[E.hexlify(E.toUtf8Bytes(msg)),a]});
 if(typeof sig!=='string'||!/^0x[0-9a-fA-F]+$/.test(sig))throw new Aviso('Your wallet did not return a valid signature.');
 try{if(sig.length===132&&E.getAddress(E.verifyMessage(msg,sig))!==a)throw new Aviso('The signature does not match the selected wallet.')}catch(e){if(e instanceof Aviso)throw e}
 return sig}
const ligados=new WeakSet();
async function useWallet(w,silent){let p;
 if(w.kind==='wc'){p=await wcInit();if(!p.session){if(silent)return;await p.connect()}}else p=w.provider;
 const a=w.kind==='wc'?p.accounts:await p.request({method:silent?'eth_accounts':'eth_requestAccounts'});if(!a?.[0])return;
 const addr=E.getAddress(a[0]);
 if(silent){if(lsGet('nsig')!==addr)return}/* only restore a session this same wallet has already signed */
 else{const antes=eth;eth=p;try{await ensureChain();toast('Sign the message in your wallet to connect');await firmar(p,addr);lsSet('nsig',addr)}catch(e){eth=antes;throw e}}
 eth=p;me=addr;if(silent){try{await ensureChain()}catch{}}bp=new E.BrowserProvider(eth);
 if(!ligados.has(p)){ligados.add(p);
  p.on?.('accountsChanged',a=>{const n=a?.[0]?E.getAddress(a[0]):null;if(n&&n===me)return;me=null;eth=null;lsDel('nsig');ui();$('#mylink').value='';['#ub','#ur','#ut','#un','#ue'].forEach(i=>$(i).textContent='—');toast('Your account changed. Reconnect and sign again.')});
  p.on?.('disconnect',()=>{me=null;eth=null;lsDel('nsig');ui()})}
 lsSet('nw',w.kind==='wc'?'wc':w.name);ui();loadU();if(!silent)toast('Wallet connected 🦥')}
async function connect(){if(me)return disconnect();const w=await pick();if(w)await useWallet(w,false)}
async function disconnect(){const p=eth;me=null;eth=null;bp=null;lsDel('nw');lsDel('nsig');ui();['#ub','#ur','#ut','#un','#ue'].forEach(i=>$(i).textContent='—');$('#mylink').value='';
 try{if(p?.disconnect)await p.disconnect();else await p?.request?.({method:'wallet_revokePermissions',params:[{eth_accounts:{}}]})}catch{}
 toast('Wallet disconnected')}
const ui=()=>{$('#cardBtn').hidden=true;if($('#cd').open)$('#cd').close();$('#cbtn').textContent=me?'Disconnect · '+sh(me):'Connect wallet';$('#cbtn').classList.toggle('on',!!me);$('#uw').textContent=me?sh(me):'Not connected'};
async function W(addr,abi){if(!me)await connect();if(!me)throw new Aviso('Connect your wallet first.');await ensureChain();bp=new E.BrowserProvider(eth);return new E.Contract(addr,abi,await bp.getSigner())}
$('#cbtn').onclick=e=>run(e.currentTarget,connect);
setTimeout(async()=>{try{const n=localStorage.getItem('nw');if(!n)return;if(n==='wc')return await useWallet({kind:'wc'},true);const w=wallets.find(x=>x.info.name===n)||((n==='Browser wallet'||n==='Wallet del navegador')&&window.ethereum?{provider:window.ethereum}:null);if(w)await useWallet({kind:'inj',name:n,provider:w.provider},true)}catch{}},700);

/* reads */
const fe=v=>E.formatEther(v)+' ETH',nt=v=>f(v)+' NOT';
/* Atomic read: every read goes out in ONE Multicall3 request and comes from the SAME block */
const MC=new E.Contract('0xcA11bde05977b3631167028862bE2a173976CA11',['function tryBlockAndAggregate(bool requireSuccess,tuple(address target,bytes callData)[] calls) payable returns (uint256 blockNumber,bytes32 blockHash,tuple(bool success,bytes returnData)[] returnData)','function getEthBalance(address addr) view returns (uint256 balance)'],rp);
const MCA='0xcA11bde05977b3631167028862bE2a173976CA11';
let lastBlock=0;
const dormir=ms=>new Promise(r=>setTimeout(r,ms));
/* calls: [[contract, function, [args]]] ; ethOf: addresses whose ETH balance is requested */
async function snapshot(calls,ethOf=[]){
 const enc=calls.map(([c,fn,a])=>({target:c.target||c.address,callData:c.interface.encodeFunctionData(fn,a||[])}));
 ethOf.forEach(ad=>enc.push({target:MCA,callData:MC.interface.encodeFunctionData('getEthBalance',[ad])}));
 let err;
 for(let t=0;t<4;t++){
  try{const[bn,,res]=await MC.tryBlockAndAggregate.staticCall(false,enc);const n=Number(bn);
   if(n<lastBlock-2)throw new Error('node behind (block '+n+' < '+lastBlock+')');
   lastBlock=Math.max(lastBlock,n);
   const vals=res.map((r,k)=>{if(!r.success)return null;try{return k<calls.length?calls[k][0].interface.decodeFunctionResult(calls[k][1],r.returnData)[0]:MC.interface.decodeFunctionResult('getEthBalance',r.returnData)[0]}catch{return null}});
   return{block:n,vals}}
  catch(e){err=e;await dormir(600*(t+1))}}
 throw err}
let gErr=null;
async function loadG(){
 const ks=['sup','pool','ca','eth','ra','mc','mr','cu','cr','own'];
 try{const r=await snapshot([[T,'totalSupply'],[T,'balanceOf',[AIR]],[A,'CLAIM_AMOUNT'],[A,'ETH_AMOUNT'],[A,'REFERRAL_AMOUNT'],[A,'MAX_TOKENS_FOR_CLAIM'],[A,'MAX_TOKENS_FOR_REFERRALS'],[A,'claimedForUsers'],[A,'claimedForReferrals'],[A,'owner']],[AIR]);
  const n={};ks.forEach((k,i)=>n[k]=r.vals[i]);n.ethpool=r.vals[ks.length];
  /* only replace what arrived complete; never show partial data */
  for(const k in n)if(n[k]!==null)G[k]=n[k];G.block=r.block;gErr=null}
 catch(e){console.warn('loadG:',e.message);gErr=e}
 const s=(id,k,fm)=>{$(id).textContent=(G[k]!==undefined&&G[k]!==null)?fm(G[k]):'—'};
 s('#sup','sup',nt);s('#pool','pool',nt);s('#cr','cr',nt);s('#ra','ra',nt);s('#eth','eth',fe);s('#hc','eth',fe);s('#ethpool','ethpool',fe);s('#c1','eth',E.formatEther);s('#c2','ca',f);s('#own','own',a=>a);
 if(G.cu!==undefined&&G.ca){const c=(G.cu/G.ca).toLocaleString('en');$('#ncl').textContent=c;$('#hn').textContent=c}else{$('#ncl').textContent='—';$('#hn').textContent='—'}
 if(G.mc!==undefined&&G.cu!==undefined){$('#rem').textContent=nt(G.mc-G.cu);$('#hq').textContent=nt(G.mc-G.cu)}else{$('#rem').textContent='—';$('#hq').textContent='—'}
 if(G.mr!==undefined&&G.cr!==undefined)$('#rem2').textContent=nt(G.mr-G.cr);else $('#rem2').textContent='—';
 for(const[b,p,x,m]of[['#bu','#pu','cu','mc'],['#br','#pr','cr','mr']])if(G[x]!==undefined&&G[m]){const pc=Number(G[x]*10000n/G[m])/100;$(b).style.width=Math.min(pc,100)+'%';$(p).textContent=pc+'% of '+nt(G[m])}
 if(gErr&&!G.block)setTimeout(loadG,8000)}
/* the card is available to any connected wallet, whether or not it has claimed */
async function verBoton(){$('#cardBtn').hidden=!me}
async function loadU(){if(!me)return;verBoton();const quien=me;
 const set=(id,v,fm)=>{$(id).textContent=v===null||v===undefined?'—':fm(v)};
 try{const r=await snapshot([[T,'balanceOf',[quien]],[A,'rewards',[quien]],[A,'totalClaimedByUser',[quien]],[A,'getReferrals',[quien]]],[quien]);
  if(me!==quien)return;const v=r.vals;
  set('#ub',v[0],nt);set('#ur',v[1],nt);set('#ut',v[2],nt);set('#un',v[3],x=>x.length);set('#ue',v[4],x=>Number(E.formatEther(x)).toFixed(5)+' ETH')}
 catch(e){console.warn('loadU:',e.message);['#ub','#ur','#ut','#un','#ue'].forEach(id=>$(id).textContent='—');setTimeout(()=>{if(me===quien)loadU()},8000)}
 $('#mylink').value=location.href.split(/[?#]/)[0]+'?ref='+me;if(!$('#qa').value)$('#qa').value=me}
const refresh=()=>{loadG();loadU()};$('#rfs').onclick=refresh;

/* claim animation */
const OV=$('#ov');
function burst(){const c=$('#oc');c.querySelectorAll('.pt').forEach(x=>x.remove());if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 for(let i=0;i<28;i++){const s=document.createElement('i'),a=i/28*6.283+Math.random()*.3,d=85+Math.random()*75;s.className='pt';s.style.setProperty('--x',Math.cos(a)*d+'px');s.style.setProperty('--y',Math.sin(a)*d+'px');s.style.background=['#c4ff00','#ff2e93','#5b21ff','#ffd84d'][i%4];s.style.animationDelay=(.15+Math.random()*.15)+'s';c.append(s)}}
function ov(st,t,p,h){OV.className='ov on '+st;$('#ot').textContent=t;$('#op').textContent=p;const a=$('#otx');a.style.display=h?'':'none';if(h)a.href='https://basescan.org/tx/'+h;if(st==='ok')burst()}
const ovx=()=>{OV.className='ov'};$('#ox').onclick=ovx;
async function send(fn,t,p){ov('wait','Confirm in your wallet','Review the signature request in your wallet.');
 let x;try{x=await fn()}catch(e){ovx();throw e}
 ov('wait','Confirming on Base','Your transaction was sent. This takes a few seconds.',x.hash);
 try{await x.wait()}catch(e){
  if(e.code==='TRANSACTION_REPLACED'){if(e.cancelled){ovx();throw new Aviso('The transaction was cancelled or replaced in your wallet.')}}
  else{ovx();if(e.receipt?.status===0)throw new Aviso('The transaction failed on the network and did not complete. Check it on BaseScan.');
   toast('Your transaction was sent, but we could not confirm it yet.',x.hash);return}}
 ov('ok',t,p,x.hash);refresh();scanTo=null;acts=[];scan();return true}
$('#claimBtn').onclick=e=>run(e.currentTarget,async()=>{const r=$('#ref').value.trim()||CFG.defRef;
 if(!r)throw new Aviso('The referrer address is missing.');
 if(!E.isAddress(r))throw new Aviso('The referral address is not valid. It must start with 0x and be 42 characters long.');
 const c=await W(AIR,AABI);if(E.getAddress(r)===me)throw new Aviso('You cannot refer yourself.');
 const[v,ca,mc,cu,pool]=await Promise.all([A.ETH_AMOUNT(),A.CLAIM_AMOUNT(),A.MAX_TOKENS_FOR_CLAIM(),A.claimedForUsers(),T.balanceOf(AIR)]);
 if(cu+ca>mc||pool<ca)throw new Aviso('The airdrop has run out: no tokens are left to claim.');
 await precheck('claim',[r],v);if(await send(()=>c.claim(r,{value:v}),'Claim successful!','You received '+f(ca)+' NOT in your wallet.')){await new Promise(z=>setTimeout(z,1800));ovx();$('#cardBtn').hidden=false;await tarjeta()}});
$('#rwBtn').onclick=e=>run(e.currentTarget,async()=>{const c=await W(AIR,AABI);
 if(await A.rewards(me)===0n)throw new Aviso('You have no rewards to collect yet.');
 await precheck('claimRewards',[],0n);await send(()=>c.claimRewards(),'Rewards collected!','Your NOT is now in your wallet.')});
/* shareable on-chain card */
let avance='';
let tj=null;
async function datos(a){
 /* everything comes from ONE single block; the per-day history was removed because no free RPC serves it verifiably */
 const r=await snapshot([[T,'balanceOf',[a]],[A,'totalClaimedByUser',[a]],[A,'getReferrals',[a]],[A,'rewards',[a]]],[a]);
 let txs=null;for(let t=0;t<3&&txs===null;t++){try{txs=await rp.getTransactionCount(a,r.block)}catch{await dormir(600)}}
 const v=r.vals;
 /* total shown by the explorer (sent + received): Blockscout, only if it responds and agrees with the on-chain counter */
 let total=null;try{const j=await (await fetch('https://base.blockscout.com/api/v2/addresses/'+a+'/counters',{signal:AbortSignal.timeout(7000)})).json(),n=Number(j.transactions_count);if(Number.isInteger(n)&&txs!==null&&n>=txs)total=n}catch{}
 return{a,bal:v[0],reclamado:v[1],refs:v[2]&&v[2].length,rew:v[3],eth:v[4],txs,total,blk:r.block,h:null}}
function dibujar(d,ocultar,p=1){const n=d.txs;const c=$('#cv'),x=c.getContext('2d'),h=d.h,nd='—',LIMA='#c4ff00',ROSA='#ff2e93',GRIS='#a89fd0';
 const tramo=(a,b)=>{const k=Math.min(Math.max((p-a)/(b-a),0),1);return 1-(1-k)**3};
 /* each block appears in turn and its numbers count up to the real value */
 let k=1;const bloque=(a,fn)=>{const v=tramo(a,a+.16);if(!v)return;k=tramo(a,a+.4);x.save();x.globalAlpha=v;x.translate(0,(1-v)*26);fn();x.restore()};
 const parte=v=>v*BigInt(Math.round(k*1000))/1000n;
 const num=v=>v==null?nd:Math.round(Number(v)*k).toLocaleString('en'),tok=v=>v==null?nd:ocultar?'•••':f(parte(v)),ev=v=>v==null?nd:ocultar?'•••':Number(E.formatEther(parte(v))).toFixed(5),dia=v=>num(v)+(v===1?' day':' days');
 const txt=(t,px,py,s,col,al='left',max,p=700)=>{x.font=p+' '+s+'px "Space Grotesk",system-ui,sans-serif';x.fillStyle=col;x.textAlign=al;x.fillText(t,px,py,max)};
 const caja=(px,py,w,a,r=22,fill='#ffffff0d')=>{x.beginPath();x.roundRect(px,py,w,a,r);x.fillStyle=fill;x.fill();const b=x.createLinearGradient(px,py,px+w,py+a);b.addColorStop(0,'#ffffff55');b.addColorStop(.5,'#ffffff0f');b.addColorStop(1,'#ffffff2e');x.strokeStyle=b;x.lineWidth=1.5;x.stroke()};
 /* aurora background */
 x.fillStyle='#07030f';x.fillRect(0,0,1200,675);
 for(const[px,py,r,col]of[[120,80,520,'#5b21ffcc'],[1150,40,460,'#ff2e93aa'],[760,760,520,'#00e5ff55'],[220,700,380,'#c4ff0040']]){const g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');x.fillStyle=g;x.fillRect(0,0,1200,675)}
 x.strokeStyle='#ffffff0b';x.lineWidth=1;for(let i=0;i<=1200;i+=40){x.beginPath();x.moveTo(i,0);x.lineTo(i,675);x.stroke()}for(let j=0;j<=675;j+=40){x.beginPath();x.moveTo(0,j);x.lineTo(1200,j);x.stroke()}
 /* sloth panel */
 bloque(0,()=>{
 caja(28,28,330,619,30);
 const refN=d.refs||0,recl=d.reclamado&&d.reclamado>0n,niv=(recl&&refN>=3)?3:(recl||refN>=1)?2:1,rango=['SLEEPYHEAD','PRIME','ONCHAIN'][niv-1],pal=[['#7a8cff','#00e5ff','#5b21ff','#7a8cff'],[LIMA,'#00e5ff','#5b21ff',LIMA],['#ffd84d','#ff2e93','#ffffff','#ffd84d']][niv-1],halo=['#5b21ff',ROSA,'#ffd84d'][niv-1];
 const an=x.createConicGradient(-1.2,193,190);[pal[0],pal[1],pal[2],pal[1],pal[3]].forEach((col,i)=>an.addColorStop(i/4,col));
 x.save();x.shadowColor=halo;x.shadowBlur=50+niv*10;x.beginPath();x.arc(193,190,128,0,7);x.fillStyle=an;x.fill();x.restore();
 x.save();x.beginPath();x.arc(193,190,116,0,7);x.fillStyle='#fff8ee';x.fill();x.clip();x.drawImage($('#nl'),77,74,232,232);x.restore();
 
 txt('SLOTH',193,378,24,GRIS,'center');txt(rango,193,422,42,'#fff','center',290);
 x.save();x.translate(193,495);x.rotate(-.09);x.strokeStyle=ROSA;x.lineWidth=5;x.beginPath();x.roundRect(-138,-34,276,68,12);x.stroke();txt('NOT ELIGIBLE',0,13,35,ROSA,'center',250);x.restore();
 txt(sh(d.a),193,578,28,'#fff','center');txt('● Base mainnet',193,616,20,LIMA,'center');
 });
 /* main figure */
 bloque(.1,()=>{
 caja(378,28,520,190,26);txt('MY $NOT STASH',406,70,20,GRIS);
 const gr=x.createLinearGradient(406,0,870,0);gr.addColorStop(0,LIMA);gr.addColorStop(1,'#00e5ff');txt(tok(d.bal),402,160,92,gr,'left',470);
 txt('Claimed: '+tok(d.reclamado)+'   ·   Referrals: '+num(d.refs),406,196,21,'#fff','left',465,500);
 });
 bloque(.18,()=>{
 caja(914,28,258,190,26,LIMA);txt(d.total!=null?'TRANSACTIONS':'TXS SENT',936,70,20,'#12003a');txt(num(d.total!=null?d.total:n),934,148,76,'#12003a','left',220);
 txt(d.total!=null?'sent and received':'signed by this wallet',936,192,20,'#12003a','left',220);
 });
 /* data */
 [['Referrals',()=>num(d.refs)],['Claimed',()=>tok(d.reclamado)],['Pending rewards',()=>tok(d.rew)],['ETH on Base',()=>ev(d.eth)],['Block read',()=>d.blk?d.blk.toLocaleString('en'):nd],['Network',()=>'Base 8453']].forEach(([nom,val],i)=>bloque(.28+i*.06,()=>{const px=378+(i%3)*268,py=234+Math.floor(i/3)*108;caja(px,py,258,94,20);txt(nom.toUpperCase(),px+20,py+32,16,GRIS,'left',220);txt(val(),px+20,py+74,36,'#fff','left',220)}));
 bloque(.55,()=>{
 caja(378,450,794,142,22);txt('ON-CHAIN DATA',400,480,16,GRIS);
 txt('Base Mainnet · Block '+(d.blk?d.blk.toLocaleString('en'):nd),400,540,34,'#fff','left',750,700);
 });
 bloque(.8,()=>{
 txt('Claim your $NOT with my link →',382,636,28,LIMA,'left',560);txt(new Date().toLocaleDateString('en-US'),1168,636,20,GRIS,'right')});
}
const quieto=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
let raf=0,turno=0;
const parar=()=>{cancelAnimationFrame(raf);raf=0};
const listo=v=>['#tw','#dl','#oc2'].forEach(i=>$(i).disabled=!v);
function cargando(){parar();avance='';const x=$('#cv').getContext('2d'),ini=performance.now();
 const paso=t=>{const a=(t-ini)/160;x.fillStyle='#07030f';x.fillRect(0,0,1200,675);
  x.save();x.beginPath();x.arc(600,290,90,0,7);x.fillStyle='#fff8ee';x.fill();x.clip();x.drawImage($('#nl'),510,200,180,180);x.restore();
  x.lineWidth=10;x.lineCap='round';x.strokeStyle='#c4ff00';x.beginPath();x.arc(600,290,115,a,a+1.6);x.stroke();x.strokeStyle='#ff2e93';x.beginPath();x.arc(600,290,115,a+3.14,a+4.74);x.stroke();
  x.fillStyle='#fff';x.textAlign='center';x.font='700 32px "Space Grotesk",system-ui,sans-serif';x.fillText('Reading your data on Base…',600,490);x.font='500 22px "Space Grotesk",system-ui,sans-serif';x.fillStyle='#a89fd0';x.fillText(avance,600,532);
  if(!quieto())raf=requestAnimationFrame(paso)};paso(ini)}
function animar(){parar();const oculto=()=>$('#oc2').checked;if(quieto())return dibujar(tj,oculto());let ini;
 const paso=t=>{ini??=t;const p=Math.min((t-ini)/2600,1);dibujar(tj,oculto(),p);raf=p<1?requestAnimationFrame(paso):0};dibujar(tj,oculto(),0);raf=requestAnimationFrame(paso)}
async function tarjeta(){if(!me)await connect();if(!me)throw new Aviso('Connect your wallet first.');
 const quien=me,mio=++turno;tj=null;listo(false);$('#cdn').textContent='';if(!$('#cd').open)$('#cd').showModal();cargando();
 try{const fuentes=Promise.all([document.fonts.load('700 40px "Space Grotesk"'),document.fonts.load('500 20px "Space Grotesk"')]).catch(()=>{});
  const[d]=await Promise.all([datos(quien),Promise.race([fuentes,new Promise(z=>setTimeout(z,2500))])]);
  if(mio!==turno||!$('#cd').open||me!==quien)return;
  if(d.bal==null||d.reclamado==null||d.eth==null)throw new Aviso('We could not read your data on Base. Try again in a few seconds.');
  tj=d;listo(true);$('#cdn').textContent='Data read at Base block '+d.blk.toLocaleString('en')+'.';animar()}
 catch(e){if(mio===turno){parar();$('#cd').close()}throw e}}
const enlace=()=>location.href.split(/[?#]/)[0]+'?ref='+tj.a;
const png=()=>new Promise((ok,no)=>{parar();dibujar(tj,$('#oc2').checked);$('#cv').toBlob(b=>b?ok(b):no(new Aviso('The image could not be created.')),'image/png')});
const bajar=async()=>{const u=URL.createObjectURL(await png()),a=document.createElement('a');a.href=u;a.download='my-NOT-card.png';a.click();setTimeout(()=>URL.revokeObjectURL(u),5000)};
$('#oc2').onchange=()=>{if(tj){parar();dibujar(tj,$('#oc2').checked)}};
$('#cd').onclose=()=>{turno++;parar();tj=null};
$('#cardBtn').onclick=e=>run(e.currentTarget,tarjeta);
$('#dl').onclick=e=>run(e.currentTarget,bajar);
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){const cv=$('#cv');cv.onpointermove=e=>{const r=cv.getBoundingClientRect();cv.style.transform=`perspective(900px) rotateY(${((e.clientX-r.left)/r.width-.5)*8}deg) rotateX(${-((e.clientY-r.top)/r.height-.5)*8}deg)`};cv.onpointerleave=()=>cv.style.transform=''}
$('#cx').onclick=()=>$('#cd').close();
$('#tw').onclick=async()=>{const texto='Join the Not Eligible club 🦥\nHere, all humans are eligible. Claim your share of the $NOT airdrop on Base 👇\n\n@Noteligiblevip #NOTELIGIBLE #NOT #BASE #AIRDROP';
 const aviso=m=>{$('#cdn').textContent=m;try{toast(m)}catch{}};
 const movil=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&/Mac/.test(navigator.platform));
 const intento='https://x.com/intent/post?text='+encodeURIComponent(texto)+'&url='+encodeURIComponent(enlace());
 /* desktop: open the X tab right away, inside the click, so pop-up blockers let it through */
 let w=null;if(!movil){w=window.open('about:blank','_blank');if(w)w.opener=null}
 const abrir=()=>{if(w&&!w.closed)w.location.href=intento;else window.open(intento,'_blank','noopener')};
 try{
  /* 1) mobile: the system share sheet attaches the image to the post (X receives it as a file) */
  if(movil){const b=await png(),f=new File([b],'my-NOT-card.png',{type:'image/png'}),d={files:[f],text:texto+'\n'+enlace()};
   if(navigator.canShare&&navigator.canShare(d)){await navigator.share(d);return}}
  /* 2) desktop: X cannot attach images through a link, so copy the image and open X so it can be pasted (Ctrl+V) */
  let ok=false;
  try{await navigator.clipboard.write([new ClipboardItem({'image/png':png()})]);ok=true}catch{}
  abrir();
  if(ok)aviso('Image copied. In X, click the post box and press Ctrl+V (⌘+V on Mac) to attach it.');
  else{await bajar();aviso('Image downloaded. In X, tap the image icon and attach my-NOT-card.png.')}}
 catch(e){if(e&&e.name==='AbortError'){if(w)w.close();return}
  try{await bajar();abrir();aviso('Image downloaded. Attach it to your post on X.')}catch{if(w)w.close();aviso('The image could not be prepared.')}}};
$('#useOwner').onclick=()=>{if(G.own)$('#ref').value=G.own;else toast('Could not read the owner yet. Try again.')};
$('#cpy').onclick=()=>{const v=$('#mylink').value;if(!v)return toast('Connect your wallet to generate your link.');navigator.clipboard.writeText(v).then(()=>toast('Link copied'),()=>$('#mylink').select())};
$('#addT').onclick=e=>run(e.currentTarget,async()=>{if(!me)await connect();if(!me)throw new Aviso('Connect your wallet first.');await eth.request({method:'wallet_watchAsset',params:{type:'ERC20',options:{address:TOK,symbol:'NOT',decimals:18}}})});

/* address lookup */
$('#qbtn').onclick=e=>run(e.currentTarget,async()=>{const a=$('#qa').value.trim(),b=$('#qb').value.trim();
 if(!E.isAddress(a))throw new Aviso('Enter a valid address (0x…).');if(b&&!E.isAddress(b))throw new Aviso('The second address is not valid.');
 const[bal,rw,tc,rf]=await Promise.all([T.balanceOf(a),A.rewards(a),A.totalClaimedByUser(a),A.getReferrals(a)]);
 const hr=b?((await A.hasReferred(a,b))?'Yes, '+sh(E.getAddress(b))+' was referred by this address.':'No, '+sh(E.getAddress(b))+' does not appear as referred by this address.'):'';
 $('#qr').innerHTML=[['Balance',nt(bal)],['Total claimed',nt(tc)],['Rewards to collect',nt(rw)],['Referrals',rf.length]].map(([k,v])=>`<div class="kv"><span>${k}</span><b>${v}</b></div>`).join('')
 +(rf.length?`<p class="note">${rf.slice(0,10).map(x=>`<a target="_blank" rel="noopener" href="https://basescan.org/address/${x}">${sh(x)}</a>`).join(' · ')}${rf.length>10?' · …':''}</p>`:'')+(hr?`<p class="note"><b>${hr}</b></p>`:'')});

/* activity: the last 100 claims, read straight from Base once per page load */
let scanTo=null,acts=[];/* also reset by send(); the list itself only changes on reload */
const HIST={max:100,span:2000,batch:10,rpcs:['https://mainnet.base.org','https://1rpc.io/base']};
/* JSON-RPC batch with retries; history needs a node that serves old blocks */
async function hrpc(calls){
 const body=JSON.stringify(calls.map(([method,params],id)=>({jsonrpc:'2.0',id,method,params})));let last;
 for(let t=0;t<6;t++){
  try{const r=await fetch(HIST.rpcs[t<4?0:1],{method:'POST',headers:{'content-type':'application/json'},body,signal:AbortSignal.timeout(15000)});
   if(!r.ok)throw new Error('HTTP '+r.status);
   const j=await r.json();if(!Array.isArray(j))throw new Error(j.error?.message||'bad response');
   const m=new Map(j.map(x=>[x.id,x]));
   return calls.map((c,i)=>{const x=m.get(i);if(!x||x.error||x.result==null)throw new Error(x?.error?.message||'missing result');return x.result})}
  catch(e){last=e;await dormir(500*(t+1))}}
 throw last}
async function inBatches(calls,onPart){const out=[];
 for(let i=0;i<calls.length;i+=HIST.batch){out.push(...await hrpc(calls.slice(i,i+HIST.batch)));onPart?.(out);await dormir(120)}
 return out}
const hex=n=>'0x'+n.toString(16);
const when=t=>new Date(t*1000).toLocaleString('en',{year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
const lk=x=>`<a target="_blank" rel="noopener" href="https://basescan.org/address/${x}">${sh(x)}</a>`;
function paint(done){
 $('#act').innerHTML=acts.length?acts.map(x=>`<div class="ev"><span><b>Claim</b> · ${lk(x.a)} · ref ${lk(x.r)}</span><a target="_blank" rel="noopener" href="https://basescan.org/tx/${x.h}">${x.ts?when(x.ts):'…'} ↗</a></div>`).join(''):done?'No claims yet.':'Reading claim history from Base…';
 const c={};acts.forEach(x=>c[x.r]=(c[x.r]||0)+1);const t=Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,5);
 $('#top5').innerHTML=t.length?t.map(([a,k],i)=>`<div class="kv"><span>${i+1}. ${lk(a)}</span><b>${k} referred claims</b></div>`).join(''):done?'No referrals yet.':'Loading…'}
async function history(){
 const cu=A.interface.encodeFunctionData('claimedForUsers'),ca=await A.CLAIM_AMOUNT();
 if(!ca)throw new Error('claim amount is zero');
 const[latest]=await hrpc([['eth_getBlockByNumber',['latest',false]]]),head=Number(latest.number)-3;
 /* claimedForUsers at past blocks shows WHERE claims happened, so empty periods are never scanned */
 const counts=async blocks=>(await inBatches(blocks.map(n=>['eth_call',[{to:AIR,data:cu},hex(n)]]))).map(v=>v==='0x'?0n:BigInt(v));
 const[top]=await counts([head]);
 let segs=top?[{a:0,b:head,va:0n,vb:top}]:[],pick;/* newest first; claims inside (a,b] */
 for(;;){let n=0;pick=[];for(const s of segs){if(n>=HIST.max)break;pick.push(s);n+=Number((s.vb-s.va)/ca)||1}
  const wide=pick.filter(s=>s.b-s.a>HIST.span);if(!wide.length)break;
  const mids=wide.map(s=>Math.floor((s.a+s.b)/2)),vals=await counts(mids);
  wide.forEach((s,i)=>{const m=mids[i],v=vals[i];segs.splice(segs.indexOf(s),1,...[{a:m,b:s.b,va:v,vb:s.vb},{a:s.a,b:m,va:s.va,vb:v}].filter(x=>x.vb>x.va))})}
 const topic=A.interface.getEvent('Referred').topicHash,addr=t=>E.getAddress('0x'+t.slice(26));
 const parse=res=>res.flat().map(l=>({b:Number(l.blockNumber),i:Number(l.logIndex),h:l.transactionHash,r:addr(l.topics[1]),a:addr(l.topics[2]),ts:l.blockTimestamp?Number(l.blockTimestamp):0}))
  .sort((x,y)=>y.b-x.b||y.i-x.i).slice(0,HIST.max);
 await inBatches(pick.map(s=>['eth_getLogs',[{address:AIR,topics:[topic],fromBlock:hex(s.a+1),toBlock:hex(s.b)}]]),res=>{acts=parse(res);paint()});
 /* real date and time of each claim, taken from its block */
 const need=[...new Set(acts.filter(x=>!x.ts).map(x=>x.b))];
 if(need.length){const bl=await inBatches(need.map(n=>['eth_getBlockByNumber',[hex(n),false]])),ts=new Map(bl.map((b,i)=>[need[i],Number(b.timestamp)]));acts.forEach(x=>x.ts||=ts.get(x.b))}
 paint(true)}
let histRun=null;
function scan(){return histRun??=(async()=>{const b=$('#more');b.hidden=true;
 $('#top5').nextElementSibling.textContent='Last 100 claims, read from Base when the page loads. Reload to update. Times are shown in your local time zone.';
 acts=[];paint();
 try{await history()}
 catch(e){console.warn('history:',e.message);if(!acts.length){$('#act').textContent='Could not read the history right now.';$('#top5').textContent='—'}else paint(true);
  b.textContent='Retry';b.hidden=false;b.disabled=false;histRun=null}})()}
$('#more').onclick=scan;

/* links */
const LK={'Explorer (BaseScan)':[['Token $NOT',`https://basescan.org/token/${TOK}`],['Airdrop contract',`https://basescan.org/address/${AIR}#code`],['Read contract',`https://basescan.org/address/${AIR}#readContract`],['Write contract',`https://basescan.org/address/${AIR}#writeContract`],['Holders',`https://basescan.org/token/${TOK}#balances`],['Airdrop transfers',`https://basescan.org/token/${TOK}?a=${AIR}`]],
'Buy & DEX':[['Uniswap',`https://app.uniswap.org/swap?chain=base&outputCurrency=${TOK}`],['Aerodrome',`https://aerodrome.finance/swap?from=eth&to=${TOK}`],['DexScreener',`https://dexscreener.com/base/${TOK}`],['GeckoTerminal',`https://www.geckoterminal.com/base/tokens/${TOK}`],['Matcha',`https://matcha.xyz/tokens/base/${TOK}`],['1inch',`https://app.1inch.io/#/8453/simple/swap/ETH/${TOK}`]],
'Community':[['Official website','https://noteligible.vip/'],['X (@Noteligiblevip)','https://x.com/Noteligiblevip'],['Telegram','https://t.me/noteligiblexyz'],['Discord','https://discord.com/invite/hY85WBTMr9'],['LayerZero Scan','https://layerzeroscan.com/'],['Base','https://base.org']]};
$('#L').innerHTML=Object.entries(LK).map(([k,v])=>`<h3 class="gt">${k}</h3><div class="chips">${v.map(([n,u])=>`<a class="chip" target="_blank" rel="noopener" href="${u}">${n} ↗</a>`).join('')}</div>`).join('');
$('#a1').textContent=TOK;$('#a2').textContent=AIR;$('#hs').href=`https://basescan.org/address/${AIR}#code`;
const q=new URLSearchParams(location.search).get('ref');if(q&&E.isAddress(q))$('#ref').value=E.getAddress(q);
loadG().then(scan);
