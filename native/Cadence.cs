using System;
using System.IO;
using System.Text;
using System.Globalization;

namespace Snowbreak.Live {
  // One portable setting. Never persist whether observation is active, a window
  // handle, or any information about the app or the selected character.
  internal static class FeedbackSetting {
    internal const int Default=60, Minimum=15, Maximum=300;
    internal static readonly string FileName=Path.Combine(Snowbreak.Live.Embedded.Root,@"Coopanion\data\snow-live\interval.txt");
    internal static bool Parse(string value,out int n){
      return Int32.TryParse((value??"").Trim(),NumberStyles.None,CultureInfo.InvariantCulture,out n) && n>=Minimum && n<=Maximum;
    }
    internal static int Read(string path,int fallback=Default){
      try{
        if(!File.Exists(path))return fallback;
        using(var stream=new FileStream(path,FileMode.Open,FileAccess.Read,FileShare.ReadWrite|FileShare.Delete)){
          if(stream.Length>48)return fallback;
          using(var input=new StreamReader(stream)){
            int n;return Parse(input.ReadToEnd(),out n)?n:fallback;
          }
        }
      }catch(IOException){return fallback;}catch(UnauthorizedAccessException){return fallback;}
    }
    internal static void Write(string path,int value){
      if(value<Minimum || value>Maximum)throw new ArgumentOutOfRangeException("value");
      Directory.CreateDirectory(Path.GetDirectoryName(path));
      var tmp=path+"."+Guid.NewGuid().ToString("N")+".tmp";
      try {
        File.WriteAllText(tmp,value.ToString(CultureInfo.InvariantCulture),new UTF8Encoding(false));
        if(File.Exists(path))File.Replace(tmp,path,null);else File.Move(tmp,path);
      } finally {try{if(File.Exists(tmp))File.Delete(tmp);}catch(IOException){}}
    }
  }

  // Only a bubble displayed by this pet can start the next interval. Sampling
  // and inference failures never count as speech. No debt on resume.
  internal sealed class Cadence {
    long last=-1,stable,blocked,modelAt;
    int delays,extra,quiet;
    internal const int Span=2400, MaxAge=6000;
    const int AutoLimit=90000, ReceiptTimeout=2400;
    internal static bool Covered(int samples,int wanted,long elapsed){
      return samples>=2 && elapsed>=0 && elapsed<=MaxAge && (samples>=wanted || elapsed>=Span);
    }
    internal long Due(int seconds){
      long resume=blocked;
      if(quiet>0){
        // An unchanged HUD can run out of distinct details. Back off instead
        // of requesting another full burst every few seconds. A new interval
        // takes effect from this same observation, even during the backoff.
        int retry=Math.Max(3500,Math.Min(6500,seconds*300));
        resume+=Math.Min(seconds*1000-Span,retry<<(quiet-1));
      }
      return Math.Max(Math.Max(stable,resume)+Span,last<0?0:last+1000L*seconds+(seconds==FeedbackSetting.Default?extra:0));
    }
    internal void Focus(long now){stable=now+1400;blocked=0;delays=quiet=0;}
    internal void Role(long now){last=-1;modelAt=0;Focus(now);}
    internal void Pause(long now,int ms){quiet=0;blocked=now+ms;}
    internal void NoDetail(long now,bool still){blocked=now;quiet=still?Math.Min(4,quiet+1):1;}
    internal void Displayed(long now,bool pressure,bool still){
      // Leave time for a retry or a slow visual model inside the 60–90 s target.
      extra=pressure?12000:still?6000:0;
      last=now;blocked=0;delays=quiet=0;
    }
    internal void Retry(long now,int seconds){
      int wait=Math.Min(10000,1100*(1<<Math.Min(3,delays++)));
      long left=last+AutoLimit-now;
      if(seconds==FeedbackSetting.Default && last>=0 && left>Span)
        wait=(int)Math.Min(wait,Math.Max(550,left-Span-ReceiptTimeout));
      quiet=0;blocked=now+wait;
    }
    internal bool LateRetry(long now,int seconds,int inferenceMs){
      // Reserve one local receipt timeout. Never move normal sampling forward.
      return seconds==FeedbackSetting.Default && last>=0 && delays>0 && now+inferenceMs+ReceiptTimeout>last+AutoLimit;
    }
    internal bool CanInfer(long now){return now>=modelAt;}
    internal void Inference(long now){modelAt=now+12500;}
  }
}
