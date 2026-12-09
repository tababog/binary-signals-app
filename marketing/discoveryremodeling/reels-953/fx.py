"""Pass de animacao sobre os intermediarios do ep2 ({pre}cat.mp4 + {pre}s.ass).
conf: pre, out, T (duracao da fala, sem o card final), bar(bool),
 overlays:[{src,ss,at,dur,speed=1,img=false,zoom=true}]  (b-roll por baixo da legenda)
 tags:[{at,dur,text,col:'r'|'g'|'y',sub:''}]  chips:[{at,dur,n,text}]  pops:[t]  whoosh:[t]
"""
import json,sys,subprocess,os
C=json.load(open(sys.argv[1]));pre=C['pre'];out=C['out'];T=C['T']
def run(c): subprocess.run(c,shell=True,check=True)
ts=lambda t:"0:%02d:%05.2f"%(int(t//60),t%60)
if not os.path.exists('fxpop.wav'):
    run('ffmpeg -v error -y -f lavfi -i "sine=f=1250:d=0.07" -af "afade=t=out:st=0.02:d=0.05,volume=0.35" -ar 48000 -ac 2 fxpop.wav')
    run('ffmpeg -v error -y -f lavfi -i "anoisesrc=d=0.32:c=pink:a=0.6" -af "bandpass=f=1800:w=1500,afade=t=in:d=0.14,afade=t=out:st=0.16:d=0.16,volume=0.5" -ar 48000 -ac 2 fxwh.wav')
P="scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,setsar=1"
ins=f"-i {pre}cat.mp4";fl=[];last="[0:v]";k=1
for o in C.get('overlays',[]):
    sp=o.get('speed',1);at=o['at'];d=o['dur']
    if o.get('img'):
        ins+=f" -loop 1 -framerate 30 -t {d} -i {o['src']}"
        z=o.get('z',0.0012)
        f=f"[{k}:v]scale=1296:2304:force_original_aspect_ratio=increase,crop=1296:2304,zoompan=z='1+{z}*on':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps=30,setsar=1"
    else:
        ins+=f" -ss {o['ss']} -t {d*sp+0.2} -i {o['src']}"
        f=f"[{k}:v]"+(f"setpts=PTS/{sp}," if sp!=1 else "")+P
        if o.get('zoom',True): f+=f",scale=w='2*trunc(540*(1+0.05*t/{d}))':h=-2:eval=frame,crop=1080:1920"
    f+=f",eq=contrast=1.05:saturation=1.1,trim=duration={d},format=yuva420p,fade=t=in:st=0:d=0.12:alpha=1,setpts=PTS-STARTPTS+{at}/TB[o{k}]"
    fl.append(f);fl.append(f"{last}[o{k}]overlay=enable='between(t,{at},{at+d})':eof_action=pass[v{k}]");last=f"[v{k}]";k+=1
if C.get('bar',True):
    ins+=f" -f lavfi -t {T} -i color=c=0xFFD700:s=1080x12:r=30"
    fl.append(f"{last}[{k}:v]overlay=x='-1080+1080*t/{T}':y=0:eof_action=pass[vb]");last="[vb]";k+=1
# ASS extra
ass=open(pre+'s.ass').read()
sty="""Style: Chip,Inter,54,&H00FFFFFF,&H00FFFFFF,&H00202020,&H00202020,-1,0,0,0,100,100,0,0,3,16,0,7,0,0,0,1
Style: TagR,Inter,60,&H00FFFFFF,&H00FFFFFF,&H002D2DE6,&H002D2DE6,-1,0,0,0,100,100,2,0,3,18,0,5,0,0,0,1
Style: TagG,Inter,60,&H00FFFFFF,&H00FFFFFF,&H004A9E1E,&H004A9E1E,-1,0,0,0,100,100,2,0,3,18,0,5,0,0,0,1
Style: TagY,Inter,60,&H00000000,&H00000000,&H0000D7FF,&H0000D7FF,-1,0,0,0,100,100,2,0,3,18,0,5,0,0,0,1
Style: Cap,Inter,50,&H0000D7FF,&H0000D7FF,&H00000000,&H80000000,-1,-1,0,0,100,100,0,0,1,6,2,5,0,0,0,1
"""
ass=ass.replace("[Events]",sty+"\n[Events]")
L=[];snd=[]
pop="\\fscx40\\fscy40\\t(0,140,\\fscx112\\fscy112)\\t(140,230,\\fscx100\\fscy100)\\fad(0,120)"
for t in C.get('tags',[]):
    st={'r':'TagR','g':'TagG','y':'TagY'}[t.get('col','r')]
    L.append(f"Dialogue: 6,{ts(t['at'])},{ts(t['at']+t['dur'])},{st},,0,0,0,,{{\\pos(540,{t.get('y',240)}){pop}}}{t['text']}")
    if t.get('sub'): L.append(f"Dialogue: 6,{ts(t['at']+0.15)},{ts(t['at']+t['dur'])},Cap,,0,0,0,,{{\\pos(540,{t.get('y',240)+105})\\fad(120,120)}}{t['sub']}")
    snd.append(('fxwh.wav',t['at']))
for c in C.get('chips',[]):
    y=c.get('y',420)
    L.append(f"Dialogue: 6,{ts(c['at'])},{ts(c['at']+c['dur'])},Chip,,0,0,0,,{{\\move(-800,{y},70,{y},0,220)\\fad(0,150)}}{{\\c&H00D7FF&}}{c['n']}{{\\c&HFFFFFF&}}  {c['text']}")
    snd.append(('fxpop.wav',c['at']+0.12))
for t in C.get('pops',[]): snd.append(('fxpop.wav',t))
for t in C.get('whoosh',[]): snd.append(('fxwh.wav',t))
open(pre+'fx.ass','w').write(ass+'\n'.join(L)+'\n')
fl.append(f"{last}ass={pre}fx.ass[v]")
a0=k;amix="[0:a]"
for j,(f,t) in enumerate(snd):
    ins+=f" -i {f}";ms=int(max(t,0)*1000)
    fl.append(f"[{a0+j}:a]adelay={ms}|{ms}[s{j}]");amix+=f"[s{j}]"
fl.append(f"{amix}amix=inputs={1+len(snd)}:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]")
open(pre+'fx.txt','w').write(';\n'.join(fl))
run(f'ffmpeg -v error -y {ins} -filter_complex_script {pre}fx.txt -map "[v]" -map "[a]" -c:v libx264 -profile:v high -level 4.1 -pix_fmt yuv420p -crf 20 -maxrate 6M -bufsize 12M -preset medium -c:a aac -b:a 192k -ar 48000 -movflags +faststart {out}')
print('ok',out)
