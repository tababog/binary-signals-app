import json,subprocess,sys
C=json.load(open(sys.argv[1]))
SRC=C['src'];W=json.load(open(C['words']));SEG=C['segs'];n=C['n'];out=C['out']
pre=C['tag']
def run(c): subprocess.run(c,shell=True,check=True)
ts=lambda t:"0:%02d:%05.2f"%(int(t//60),t%60)
ev=[];off=0;starts=[]
for i,s in enumerate(SEG):
    a,b,m=s[0],s[1],s[2]; vf_from=s[3] if len(s)>3 else None
    d=b-a;starts.append(off)
    z={'push':f"1+0.06*t/{d}",'reveal':f"1+0.25*t/{d}",'still':"1.02"}[m]
    vf=(f"scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,"
        f"scale=w='2*trunc(540*({z}))':h=-2:eval=frame,crop=1080:1920,eq=contrast=1.05:saturation=1.1,fps=30,setsar=1")
    af=f"afade=t=in:d=0.03,afade=t=out:st={d-0.05}:d=0.05"
    if vf_from is None:
        run(f"ffmpeg -v error -y -ss {a} -t {d} -i {SRC} -vf \"{vf}\" -af \"{af}\" -c:v libx264 -crf 17 -preset fast -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -ac 2 {pre}{i}.mp4")
    else:
        run(f"ffmpeg -v error -y -ss {vf_from} -t {d} -i {SRC} -ss {a} -t {d} -i {SRC} -map 0:v -map 1:a -vf \"{vf}\" -af \"{af}\" -c:v libx264 -crf 17 -preset fast -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -ac 2 {pre}{i}.mp4")
    ws=[x for x in W if a<=x[0]<b];grp=[];cur=[]
    for w in ws:
        cur.append(w)
        if w[2][-1] in '.?!,' or len(cur)==3: grp.append(cur);cur=[]
    if cur: grp.append(cur)
    for g in grp:
        for k,w in enumerate(g):
            st=off+w[0]-a; e=off+(g[k+1][0] if k+1<len(g) else w[1]+0.35)-a
            fix=lambda t:C.get('fix',{}).get(t.upper().strip('.,?!'),t.upper())+(t[-1] if t[-1] in '.,?!' and C.get('fix',{}).get(t.upper().strip('.,?!')) else '')
            ev.append([st,min(e,off+d),' '.join(('{\\c&H00D7FF&}'+fix(x[2])+'{\\c&HFFFFFF&}') if j==k else fix(x[2]) for j,x in enumerate(g))])
    off+=d
T=off;ev.sort()
for x,y in zip(ev,ev[1:]):
    if x[1]>y[0]: x[1]=y[0]
END=2.8
col=C.get('stampcol','&H002D2DE6')
hdr=f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Sub,Inter,78,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,7,2,2,60,60,520,1
Style: Top,Inter,72,&H00000000,&H00000000,&H0000D7FF,&H0000D7FF,-1,0,0,0,100,100,0,0,3,18,0,8,50,50,300,1
Style: Tag,Inter,40,&H00FFFFFF,&H00FFFFFF,&H002D2DE6,&H002D2DE6,-1,0,0,0,100,100,1,0,3,12,0,7,60,60,170,1
Style: Cnt,Inter,40,&H00000000,&H00000000,&H00FFFFFF,&H00FFFFFF,-1,0,0,0,100,100,1,0,3,12,0,9,60,60,170,1
Style: Stamp,Inter,130,{C.get('stamptxt','&H00FFFFFF')},&H00FFFFFF,{col},{col},-1,0,0,0,100,100,6,0,{C.get('stampbs',3)},{C.get('stampbord',26)},0,5,0,0,0,1
Style: Big,Inter,84,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,7,2,5,60,60,0,1
Style: Box,Inter,62,&H00000000,&H00000000,&H0000D7FF,&H0000D7FF,-1,0,0,0,100,100,0,0,3,16,0,5,60,60,0,1
Style: Sm,Inter,52,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,5,1,5,60,60,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
Y='{\\c&H00D7FF&}'
L=[f"Dialogue: 0,{ts(s)},{ts(e)},Sub,,0,0,0,,{t}" for s,e,t in ev]
L.append(f"Dialogue: 1,{ts(0)},{ts(T)},Tag,,0,0,0,,VAI A LEILÃO")
if C.get("counter",True): L.append(f"Dialogue: 1,{ts(0)},{ts(T)},Cnt,,0,0,0,,CASA {n}/14")
h_end=starts[C['hook_until']] if C['hook_until']<len(starts) else T
if C.get('hook'): L.append(f"Dialogue: 2,{ts(0)},{ts(h_end)},Top,,0,0,0,,{{\\fad(0,150)}}{C['hook']}")
for (si,txt,du) in C.get('cards',[]):
    L.append(f"Dialogue: 2,{ts(starts[si])},{ts(starts[si]+du)},Top,,0,0,0,,{{\\fad(80,120)}}{txt}")
px,py=C.get('stamp_pos',[300,1150])
stamps=C['stamps'] if 'stamps' in C else [[C['stamp_at'][0],C['stamp_at'][1],None]]
sts=[]
for (si,dt,du) in stamps:
    st=starts[si]+dt; en=T if du is None else st+du; sts.append(st)
    anim="\\fscx320\\fscy320\\alpha&HFF&\\t(0,140,\\fscx100\\fscy100\\alpha&H00&)\\t(140,200,\\frz-14)\\t(200,260,\\frz-6)\\t(260,320,\\frz-10)"
    L.append(f"Dialogue: 7,{ts(st)},{ts(en)},Stamp,,0,0,0,,{{\\pos({px},{py})\\frz-10{anim}\\fad(0,150)}}{C['stamp']}")
    animb=anim.replace('\\alpha&HFF&','\\3a&HFF&').replace('\\alpha&H00&','\\3a&H00&')
    if C.get('stampbox'):
        bw,bh=C['stampbox']
        for (w,h,bd) in [(bw,bh,12),(bw-36,bh-36,5)]:
            path=f"m 0 0 l {w} 0 l {w} {h} l 0 {h} l 0 0"
            L.append(f"Dialogue: 7,{ts(st)},{ts(en)},Stamp,,0,0,0,,{{\\an5\\pos({px},{py})\\1a&HFF&\\3c{col}\\bord{bd}\\shad0\\frz-10{animb}\\fad(0,150)\\p1}}{path}{{\\p0}}")
c=T+0.05
L+=[f"Dialogue: 4,{ts(c)},{ts(T+END)},Big,,0,0,0,,{{\\pos(540,760)\\fad(150,0)}}E VOCÊ,\\NDARIA {Y}LANCE?",
    f"Dialogue: 4,{ts(c+0.4)},{ts(T+END)},Box,,0,0,0,,{{\\pos(540,1000)\\fad(150,0)}}COMENTE SIM OU NÃO",
    f"Dialogue: 4,{ts(c+0.8)},{ts(T+END)},Sm,,0,0,0,,{{\\pos(540,1120)\\fad(150,0)}}{C.get('endtxt','Me segue para ver a {Y}próxima casa')}"]
open(pre+'s.ass','w').write(hdr+'\n'.join(L)+'\n')
last=len(SEG)-1
run(f'ffmpeg -v error -y -sseof -0.05 -i {pre}{last}.mp4 -frames:v 1 {pre}last.png')
run(f'ffmpeg -v error -y -loop 1 -t {END} -i {pre}last.png -f lavfi -t {END} -i anullsrc=r=48000:cl=stereo -vf "fps=30,gblur=sigma=18,eq=brightness=-0.35:saturation=0.5,setsar=1" -c:v libx264 -crf 17 -preset fast -pix_fmt yuv420p -c:a aac -b:a 192k -shortest {pre}e.mp4')
open(pre+'l.txt','w').write(''.join(f"file '{pre}{i}.mp4'\n" for i in range(len(SEG)))+f"file '{pre}e.mp4'\n")
run(f'ffmpeg -v error -y -f concat -safe 0 -i {pre}l.txt -c copy {pre}cat.mp4')
ins=' '.join(['-i thump.wav -i buzz.wav']*len(sts))
fl=';'.join(f'[{2*i+1}:a]adelay={int(t*1000)}|{int(t*1000)},volume=0.8[t{i}];[{2*i+2}:a]adelay={int(t*1000)+120}|{int(t*1000)+120}[z{i}]' for i,t in enumerate(sts))
mix='[0:a]'+''.join(f'[t{i}][z{i}]' for i in range(len(sts)))
fl+=f';{mix}amix=inputs={1+2*len(sts)}:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]'
run(f'ffmpeg -v error -y -i {pre}cat.mp4 {ins} -filter_complex "{fl}" -map 0:v -map "[a]" -vf "ass={pre}s.ass" -c:v libx264 -profile:v high -level 4.1 -pix_fmt yuv420p -crf 20 -maxrate 6M -bufsize 12M -preset medium -c:a aac -b:a 192k -ar 48000 -movflags +faststart {out}')
print(out,'T',round(T+END,1),[round(s,1) for s in starts])
