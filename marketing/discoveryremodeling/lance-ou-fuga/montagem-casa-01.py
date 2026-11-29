import json,subprocess
SRC='../vc30/dl/d.mp4'
W=json.load(open('../vc30/d-words.json'))
SEG=[(1.2,3.9,'push'),(6.2,7.7,'push'),(24.3,27.5,'push'),(50.7,53.0,'push'),(66.8,70.6,'reveal'),(72.0,75.8,'push'),(79.4,81.7,'still'),(85.0,87.3,'push'),(96.5,99.0,'push'),(103.2,108.0,'still')]
def run(c): subprocess.run(c,shell=True,check=True)
ts=lambda t:"0:%02d:%05.2f"%(int(t//60),t%60)
ev=[];off=0;starts=[]
for i,(a,b,m) in enumerate(SEG):
    d=b-a;starts.append(off)
    if m=='push': z=f"1+0.06*t/{d}"
    elif m=='reveal': z=f"1+0.25*t/{d}"
    else: z="1.02"
    vf=(f"scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,"
        f"scale=w='2*trunc(540*({z}))':h=-2:eval=frame,crop=1080:1920,eq=contrast=1.05:saturation=1.1,fps=30,setsar=1")
    run(f"ffmpeg -v error -y -ss {a} -t {d} -i {SRC} -vf \"{vf}\" -af \"afade=t=in:d=0.03,afade=t=out:st={d-0.05}:d=0.05\" -c:v libx264 -crf 17 -preset fast -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -ac 2 s{i}.mp4")
    ws=[x for x in W if a<=x[0]<b];grp=[];cur=[]
    for w in ws:
        cur.append(w)
        if w[2][-1] in '.?!,' or len(cur)==3: grp.append(cur);cur=[]
    if cur: grp.append(cur)
    for g in grp:
        for k,w in enumerate(g):
            s=off+w[0]-a; e=off+(g[k+1][0] if k+1<len(g) else w[1]+0.35)-a
            ev.append([s,min(e,off+d),' '.join(('{\\c&H00D7FF&}'+x[2].upper().replace('LEILÃO','LEILÃO')+'{\\c&HFFFFFF&}') if j==k else x[2].upper() for j,x in enumerate(g))])
    off+=d
T=off;ev.sort()
for x,y in zip(ev,ev[1:]):
    if x[1]>y[0]: x[1]=y[0]
END=2.8
hdr="""[Script Info]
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
Style: Stamp,Inter,130,&H00FFFFFF,&H00FFFFFF,&H002D2DE6,&H002D2DE6,-1,0,0,0,100,100,6,0,3,26,0,5,0,0,0,1
Style: Big,Inter,84,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,7,2,5,60,60,0,1
Style: Box,Inter,62,&H00000000,&H00000000,&H0000D7FF,&H0000D7FF,-1,0,0,0,100,100,0,0,3,16,0,5,60,60,0,1
Style: Sm,Inter,52,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,5,1,5,60,60,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
Y='{\\c&H00D7FF&}'
L=[f"Dialogue: 0,{ts(s)},{ts(e)},Sub,,0,0,0,,{t}" for s,e,t in ev]
L.append(f"Dialogue: 1,{ts(0)},{ts(T)},Tag,,0,0,0,,VAI A LEILÃO")
L.append(f"Dialogue: 1,{ts(0)},{ts(T)},Cnt,,0,0,0,,CASA 1/14")
L.append(f"Dialogue: 2,{ts(0)},{ts(starts[2])},Top,,0,0,0,,{{\\fad(0,150)}}QUE NOTA VOCÊ DÁ\\NPARA ESSA CASA?")
L.append(f"Dialogue: 2,{ts(starts[4])},{ts(starts[4]+1.6)},Top,,0,0,0,,{{\\fad(80,120)}}AGORA OLHA\\NPOR DENTRO 👀".replace(' 👀',''))
st=starts[9]+0.3
L.append(f"Dialogue: 3,{ts(st)},{ts(T)},Stamp,,0,0,0,,{{\\pos(300,1150)\\frz-8\\fscx260\\fscy260\\alpha&HFF&\\t(0,160,\\fscx100\\fscy100\\alpha&H00&)}}FUGA ❌".replace(' ❌',''))
c=T+0.05
L+=[f"Dialogue: 4,{ts(c)},{ts(T+END)},Big,,0,0,0,,{{\\pos(540,760)\\fad(150,0)}}E VOCÊ,\\NDARIA {Y}LANCE?",
    f"Dialogue: 4,{ts(c+0.4)},{ts(T+END)},Box,,0,0,0,,{{\\pos(540,1000)\\fad(150,0)}}COMENTE SIM OU NÃO",
    f"Dialogue: 4,{ts(c+0.8)},{ts(T+END)},Sm,,0,0,0,,{{\\pos(540,1120)\\fad(150,0)}}Me segue para ver a {Y}casa 2/14"]
open('s.ass','w').write(hdr+'\n'.join(L)+'\n')
run('ffmpeg -v error -y -sseof -0.05 -i s9.mp4 -frames:v 1 last.png')
run(f'ffmpeg -v error -y -loop 1 -t {END} -i last.png -f lavfi -t {END} -i anullsrc=r=48000:cl=stereo -vf "fps=30,gblur=sigma=18,eq=brightness=-0.35:saturation=0.5,setsar=1" -c:v libx264 -crf 17 -preset fast -pix_fmt yuv420p -c:a aac -b:a 192k -shortest se.mp4')
open('l.txt','w').write(''.join(f"file 's{i}.mp4'\n" for i in range(len(SEG)))+"file 'se.mp4'\n")
run('ffmpeg -v error -y -f concat -safe 0 -i l.txt -c copy cat.mp4')
# stamp thump sfx
run(f'ffmpeg -v error -y -f lavfi -i "aevalsrc=0.9*sin(2*PI*(90-50*t)*t)*exp(-t*9):d=0.6:s=48000" -ac 2 thump.wav')
dms=int(st*1000)
run(f'ffmpeg -v error -y -i cat.mp4 -i thump.wav -filter_complex "[1:a]adelay={dms}|{dms}[t];[0:a][t]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]" -map 0:v -map "[a]" -vf "ass=s.ass" -c:v libx264 -profile:v high -level 4.1 -pix_fmt yuv420p -crf 20 -maxrate 6M -bufsize 12M -preset medium -c:a aac -b:a 192k -ar 48000 -movflags +faststart ep1.mp4')
print('T',T+END,[round(s,1) for s in starts])
