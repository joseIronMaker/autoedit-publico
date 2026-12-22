import subprocess,numpy as np,sys
for p in sys.argv[1:]:
    x=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",p,"-ac","1","-ar","16000","-f","f32le","-"],capture_output=True).stdout,np.float32)
    h=160;e=np.array([np.sqrt((x[i:i+800]**2).mean()) for i in range(0,len(x)-800,h)]);d=np.maximum(0,np.log(e[8:]+1e-3)-np.log(e[:-8]+1e-3))
    pk=[i for i in range(2,len(d)-2) if d[i]==d[max(0,i-40):i+40].max() and d[i]>.45]
    print(p,f"{len(x)/16000:.1f}s"); print("  golpes:",[round((i+8)*.01,2) for i in pk][:60]); s=np.array([np.sqrt((x[i:i+16000]**2).mean()) for i in range(0,len(x)-16000,16000)]);print("  nivel/s:",(20*np.log10(s+1e-6)).round().astype(int).tolist())
