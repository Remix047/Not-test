/* WalletConnect expects Node globals that the browser does not provide */
window.global=window.global||window;window.process=window.process||{env:{},browser:true,version:'',versions:{},nextTick:(f,...a)=>queueMicrotask(()=>f(...a)),emitWarning(){},on(){},once(){},off(){},emit(){},listeners:()=>[]};
