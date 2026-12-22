function registerSystemLocks(powerMonitor,lock){for(const event of ['suspend','shutdown','lock-screen'])powerMonitor.on(event,()=>lock('System session or power state changed.'));}
module.exports={registerSystemLocks};
