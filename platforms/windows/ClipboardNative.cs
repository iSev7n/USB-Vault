using System;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;

// Win32 clipboard transaction: markers first, plaintext last, one open/close.
public static class UsbVaultClipboard {
    [DllImport("user32.dll", CharSet=CharSet.Unicode, SetLastError=true)] static extern uint RegisterClipboardFormat(string name);
    [DllImport("user32.dll", CharSet=CharSet.Unicode, SetLastError=true)] static extern IntPtr CreateWindowEx(uint ex, string cls, string name, uint style, int x, int y, int w, int h, IntPtr parent, IntPtr menu, IntPtr instance, IntPtr param);
    [DllImport("user32.dll")] static extern bool DestroyWindow(IntPtr hwnd);
    [DllImport("user32.dll")] static extern bool OpenClipboard(IntPtr hwnd);
    [DllImport("user32.dll")] static extern bool CloseClipboard();
    [DllImport("user32.dll")] static extern bool EmptyClipboard();
    [DllImport("user32.dll")] static extern IntPtr SetClipboardData(uint format, IntPtr data);
    [DllImport("user32.dll")] static extern IntPtr GetClipboardData(uint format);
    [DllImport("kernel32.dll")] static extern IntPtr GlobalAlloc(uint flags, UIntPtr size);
    [DllImport("kernel32.dll")] static extern IntPtr GlobalLock(IntPtr handle);
    [DllImport("kernel32.dll")] static extern bool GlobalUnlock(IntPtr handle);
    [DllImport("kernel32.dll")] static extern IntPtr GlobalFree(IntPtr handle);
    [DllImport("kernel32.dll")] static extern UIntPtr GlobalSize(IntPtr handle);
    static uint Format(string name) { uint f=RegisterClipboardFormat(name); if(f==0) throw new InvalidOperationException(); return f; }
    static uint OwnerFormat() { return Format("USBVault.SensitiveClipboard.Owner.v1"); }
    static void WithClipboard(Action action) {
        // A real owner HWND is required; opening with NULL then emptying can make SetClipboardData fail.
        IntPtr hwnd=CreateWindowEx(0,"STATIC","USB Vault Clipboard",0,0,0,0,0,IntPtr.Zero,IntPtr.Zero,IntPtr.Zero,IntPtr.Zero);
        if(hwnd==IntPtr.Zero) throw new InvalidOperationException();
        try {
            bool opened=false;
            for(int i=0;i<20;i++) { if(OpenClipboard(hwnd)) {opened=true;break;} Thread.Sleep(25); }
            if(!opened) throw new InvalidOperationException();
            try { action(); } finally { CloseClipboard(); }
        } finally { DestroyWindow(hwnd); }
    }
    static void Put(uint format, byte[] data) {
        IntPtr h=GlobalAlloc(0x42,new UIntPtr((uint)data.Length)); // movable, zero-initialized
        if(h==IntPtr.Zero) throw new InvalidOperationException();
        try {
            IntPtr p=GlobalLock(h); if(p==IntPtr.Zero) throw new InvalidOperationException();
            try { Marshal.Copy(data,0,p,data.Length); } finally { GlobalUnlock(h); }
            if(SetClipboardData(format,h)==IntPtr.Zero) throw new InvalidOperationException();
            h=IntPtr.Zero; // ownership transferred to Windows
        } finally { if(h!=IntPtr.Zero) GlobalFree(h); }
    }
    public static void Copy(string token, byte[] text) {
        if(text.Length<2 || text.Length>2097154 || text.Length%2!=0 || text[text.Length-1]!=0 || text[text.Length-2]!=0) throw new InvalidOperationException();
        uint exclude=Format("ExcludeClipboardContentFromMonitorProcessing"), history=Format("CanIncludeInClipboardHistory"), cloud=Format("CanUploadToCloudClipboard"), owner=OwnerFormat();
        WithClipboard(delegate {
            if(!EmptyClipboard()) throw new InvalidOperationException();
            try {
                Put(exclude,new byte[]{1,0,0,0}); Put(history,new byte[4]); Put(cloud,new byte[4]);
                Put(owner,Encoding.ASCII.GetBytes(token));
                Put(13,text); // CF_UNICODETEXT, only after every protection marker succeeds
            } catch { EmptyClipboard(); throw; }
        });
    }
    public static void Clear(string token) {
        uint owner=OwnerFormat(); byte[] expected=Encoding.ASCII.GetBytes(token);
        WithClipboard(delegate {
            IntPtr h=GetClipboardData(owner); if(h==IntPtr.Zero || GlobalSize(h).ToUInt64()<(ulong)expected.Length) return;
            IntPtr p=GlobalLock(h); if(p==IntPtr.Zero) throw new InvalidOperationException();
            bool matches=true;
            try { for(int i=0;i<expected.Length;i++) if(Marshal.ReadByte(p,i)!=expected[i]) {matches=false;break;} }
            finally { GlobalUnlock(h); }
            if(matches && !EmptyClipboard()) throw new InvalidOperationException();
        });
    }
}
