function registerSystemLocks(powerMonitor,lock){for(const event of ['lock-screen','suspend','shutdown'])powerMonitor.on(event,()=>lock('Windows session locked or power state changed.'));}
module.exports={registerSystemLocks};
