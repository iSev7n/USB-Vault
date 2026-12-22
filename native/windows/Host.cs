using System;
using System.IO;
using System.IO.Pipes;
using System.Text;
using System.Text.RegularExpressions;
using System.Web.Script.Serialization;
using System.Collections.Generic;
class Host {
 const int Max=16384;
 static byte[] ReadExact(Stream s,int n){byte[] b=new byte[n];int p=0;while(p<n){int k=s.Read(b,p,n-p);if(k==0)throw new IOException();p+=k;}return b;}
 static void Reply(string s){byte[] b=Encoding.UTF8.GetBytes(s);if(b.Length>Max)throw new IOException();Stream o=Console.OpenStandardOutput();byte[] h=BitConverter.GetBytes(b.Length);o.Write(h,0,4);o.Write(b,0,b.Length);o.Flush();Array.Clear(b,0,b.Length);}
 static int Main(string[] args){try{
  if(!(args.Length>=1&&Regex.IsMatch(args[0],@"^chrome-extension://[a-p]{32}/?$")) && !(args.Length>=2&&args[1]=="usb-extension@usb-vault.local"&&Path.IsPathRooted(args[0])&&Path.GetFileName(args[0])=="Firefox.json"))throw new IOException();
  Stream input=Console.OpenStandardInput();int n=BitConverter.ToInt32(ReadExact(input,4),0);if(n<=0||n>Max-1)throw new IOException();byte[] raw=ReadExact(input,n);string json=Encoding.UTF8.GetString(raw);Array.Clear(raw,0,raw.Length);var serializer=new JavaScriptSerializer{MaxJsonLength=Max,RecursionLimit=8};var data=serializer.Deserialize<Dictionary<string,object>>(json);object value;if(!data.TryGetValue("pipe",out value)||!(value is string)||!Regex.IsMatch((string)value,@"^[a-f0-9]{32}$"))throw new IOException();
  using(var pipe=new NamedPipeClientStream(".","usb-vault-"+(string)value,PipeDirection.InOut,PipeOptions.Asynchronous,System.Security.Principal.TokenImpersonationLevel.Identification)){
   pipe.Connect(3000);byte[] payload=Encoding.UTF8.GetBytes(serializer.Serialize(data)+"\n");if(payload.Length>Max)throw new IOException();pipe.Write(payload,0,payload.Length);pipe.Flush();Array.Clear(payload,0,payload.Length);
   using(var response=new MemoryStream()){byte[] chunk=new byte[1024];var deadline=DateTime.UtcNow.AddSeconds(85);while(response.Length<Max){int ms=(int)(deadline-DateTime.UtcNow).TotalMilliseconds;if(ms<=0)throw new IOException();var ar=pipe.BeginRead(chunk,0,chunk.Length,null,null);int count;using(var wait=ar.AsyncWaitHandle){if(!wait.WaitOne(ms))throw new IOException();count=pipe.EndRead(ar);}if(count<=0)throw new IOException();for(int i=0;i<count;i++){if(chunk[i]==10){Reply(Encoding.UTF8.GetString(response.ToArray()));Array.Clear(chunk,0,chunk.Length);return 0;}if(response.Length>=Max)throw new IOException();response.WriteByte(chunk[i]);}}throw new IOException();}
  }
 }catch{try{Reply("{\"ok\":false,\"error\":\"Native host unavailable.\"}");}catch{}return 1;}}
}
