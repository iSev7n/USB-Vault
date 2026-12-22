const net=require('node:net'),crypto=require('node:crypto');const {validate}=require('./protocol');
const LIMIT=16384;
function startBridge({handle,pipePath,token=crypto.randomBytes(32).toString('hex')}){
 const sockets=new Set();let busy=false,closed=false;const server=net.createServer(socket=>{
  if(closed||sockets.size>=4){socket.destroy();return;}sockets.add(socket);socket.on('error',()=>{});socket.on('close',()=>sockets.delete(socket));socket.setTimeout(90000,()=>socket.destroy());let input=Buffer.alloc(0),started=false;
  socket.on('data',async chunk=>{if(started){socket.destroy();return;}if(input.length+chunk.length>LIMIT){socket.destroy();return;}input=Buffer.concat([input,chunk]);const newline=input.indexOf(10);if(newline<0)return;started=true;if(newline!==input.length-1){socket.destroy();return;}
   let acquired=false;try{const req=validate(JSON.parse(input.toString('utf8')),token);input.fill(0);if(busy)throw Error('Browser request already in progress.');busy=acquired=true;const result=await handle(req,()=>!closed&&!socket.destroyed);if(closed||socket.destroyed)return;const out=JSON.stringify({ok:true,...result});if(Buffer.byteLength(out)>LIMIT)throw Error('Response too large.');socket.end(out+'\n');}catch{if(!socket.destroyed)socket.end('{"ok":false,"error":"Request denied or unavailable."}\n');}finally{if(acquired)busy=false;input.fill(0);}
  });
 });
 const ready=new Promise((resolve,reject)=>{server.once('error',reject);server.listen(pipePath,resolve);});server.on('error',()=>{});
 return {ready,close(){closed=true;for(const s of sockets)s.destroy();server.close();}};
}
module.exports={startBridge};
