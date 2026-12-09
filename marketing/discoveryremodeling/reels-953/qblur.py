import cv2,json,subprocess,sys,numpy as np
src,js,out,t0,t1=sys.argv[1],sys.argv[2],sys.argv[3],float(sys.argv[4]),float(sys.argv[5])
d={int(k):v for k,v in json.load(open(js)).items() if t0*30<=int(k)<=t1*30 and v[0]>=12}
ks=sorted(d);P={k:(d[k][1],d[k][2],d[k][3]) for k in ks}
for a,b in zip(ks,ks[1:]):
    if 1<b-a<=40:
        for i in range(a+1,b):
            u=(i-a)/(b-a);P[i]=tuple(d[a][j]*(1-u)+d[b][j]*u for j in (1,2,3))
f0,f1=int(t0*30),int(t1*30)
for i in range(f0,f1+1):
    if i not in P:
        n=min(P,key=lambda k:abs(k-i));P[i]=P[n]
cap=cv2.VideoCapture(src)
p=subprocess.Popen(f"ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s 1080x1920 -r 30 -i - -i {src} -map 0:v -map 1:a -c:v libx264 -crf 17 -preset fast -pix_fmt yuv420p -c:a copy -shortest {out}",shell=True,stdin=subprocess.PIPE)
i=0
while True:
    ok,f=cap.read()
    if not ok:break
    if i in P:
        x,y,s=P[i];w=int(45*max(s,1));h=int(40*max(s,1));x0,y0=max(0,int(x-w)),max(0,int(y-h));x1,y1=min(1080,int(x+w)),min(1920,int(y+h))
        if x1>x0 and y1>y0: f[y0:y1,x0:x1]=cv2.GaussianBlur(f[y0:y1,x0:x1],(0,0),14)
    p.stdin.write(f.tobytes());i+=1
p.stdin.close();p.wait()
