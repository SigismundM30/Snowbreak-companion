using System;
using System.Runtime.InteropServices;

namespace Snowbreak.Live {
  internal enum Tier { Signals, Small, Large }

  // The portable app ships no driver bindings. Query NVIDIA once per interval,
  // never start a shell or scan processes to estimate graphics pressure.
  internal sealed class Budget : IDisposable {
    [StructLayout(LayoutKind.Sequential)]
    struct Memory { public ulong Total,Free,Used; }
    [StructLayout(LayoutKind.Sequential)]
    struct Load { public uint Gpu,DecoderMemory; }
    [DllImport("nvml.dll"),DefaultDllImportSearchPaths(DllImportSearchPath.System32)]
    static extern int nvmlInit_v2();
    [DllImport("nvml.dll"),DefaultDllImportSearchPaths(DllImportSearchPath.System32)]
    static extern int nvmlDeviceGetHandleByIndex_v2(uint i,out IntPtr device);
    [DllImport("nvml.dll"),DefaultDllImportSearchPaths(DllImportSearchPath.System32)]
    static extern int nvmlDeviceGetMemoryInfo(IntPtr device,out Memory mem);
    [DllImport("nvml.dll"),DefaultDllImportSearchPaths(DllImportSearchPath.System32)]
    static extern int nvmlDeviceGetUtilizationRates(IntPtr device,out Load load);
    [DllImport("nvml.dll"),DefaultDllImportSearchPaths(DllImportSearchPath.System32)]
    static extern int nvmlShutdown();

    IntPtr device;
    bool loaded;
    int tight,high,calm;
    public int Free=-1, Total=-1, Busy=-1;
    public bool Pressured { get; private set; }
    public Budget(){
      try{
        loaded=nvmlInit_v2()==0;
        if(loaded && nvmlDeviceGetHandleByIndex_v2(0,out device)==0)Refresh();
      }catch{device=IntPtr.Zero;}
    }
    public void Refresh(){
      Free=Total=Busy=-1;
      if(device==IntPtr.Zero)return;
      try{
        Memory m;
        if(nvmlDeviceGetMemoryInfo(device,out m)==0){
          Free=(int)(m.Free>>20);Total=(int)(m.Total>>20);
        }
        Load u;
        if(nvmlDeviceGetUtilizationRates(device,out u)==0 && u.Gpu<=100)Busy=(int)u.Gpu;
      }catch{}
      UpdatePressure();
    }
    // One inference can briefly fill the GPU. Require two high polls to
    // throttle, unless memory is already scarce. Resume with hysteresis.
    void UpdatePressure(){
      if(Free<0 && Busy<0){high=calm=0;Pressured=false;return;}
      high=Busy>=91?Math.Min(2,high+1):0;
      calm=Busy<84 && (Free<0 || Free>=1536)?Math.Min(2,calm+1):0;
      if((Free>=0 && Free<1200) || high>=2)Pressured=true;
      else if(calm>=2)Pressured=false;
    }
    // Size for the measured peak plus headroom. Leave the desktop/game first
    // choice of memory even if the user asks for the larger model.
    public static Tier Choose(int choice,int free,bool small,bool large){
      if(choice==1)return Tier.Signals;
      if(choice==2 && large && free>=8704)return Tier.Large;
      if(small && (free<0 || free>=3456))return Tier.Small;
      return Tier.Signals;
    }
    public bool Release(){
      tight=Free>=0 && Free<880 ? tight+1:0;
      return tight>=2 || (Free>=0 && Free<448);
    }
    public void Dispose(){
      if(loaded)try{nvmlShutdown();}catch{}
      loaded=false;device=IntPtr.Zero;
    }
  }
}
