// Meridius. Offline orthographic solid model & studio renderer.
// g++ -O3 -ffast-math -fopenmp -march=native tools/device.cpp -l:libwebp.so.7 -o /tmp/device
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <algorithm>
#include <vector>
using namespace std;
extern "C" size_t WebPEncodeRGB(const unsigned char*,int,int,int,float,unsigned char**);
extern "C" void WebPFree(void*);
constexpr double PI=M_PI;
struct C{
 double r,g,b;
 C operator*(double n)const{return {r*n,g*n,b*n};}
 C operator+(C a)const{return {r+a.r,g+a.g,b+a.b};}
 C operator*(C a)const{return {r*a.r,g*a.g,b*a.b};}
};
C grey{1,.96,.94},heat{1,.295,.025},black{0,0,0},copper{1,.485,.26};
double sq(double x){return x*x;}
double lim(double x){return clamp(x,0.,1.);}
double gauss(double x){return exp(-x*x);}
double sat(double x){return x<0?0:x>1?1:x;}
double noise(int i,int j){unsigned n=i*864319u+j*41681119u;n=(n^(n>>13))*2654435761u;n^=n>>16;return (n%8192)/8192.-.5;}
double line(double x,double y,double a,double b,double c,double d){
 double k=lim(((x-a)*(c-a)+(y-b)*(d-b))/(sq(c-a)+sq(d-b)));return hypot(x-a-k*(c-a),y-b-k*(d-b));
}
struct Layer{double z,w,h,r,d,bevel;int type;};
struct Cam {
 double a,cs,sn,el,vs,vc,tanv,roll,sep;
 vector<Layer> parts;
 Cam(double ang,double p,bool portrait){
 sep=p;a=ang;cs=cos(a);sn=sin(a);el=.64-.212*p+.034*sin(2*(a-.74));vs=sin(el);vc=cos(el);tanv=vc/vs;roll=-.198+.128*p+.034*sin(2*a);
 double dz=.26+(portrait?6.55:2.50)*p;
 parts.push_back({dz+.224,2.32,1.72,.54,.45,.065,0});
 if(p>.001){
 parts.push_back({dz*.53+.068,1.08,1.08,1.08,.125,.038,3});
 parts.push_back({dz*.53-.075,2.17,1.58,.48,.16,.046,2});
 parts.push_back({.406*p,1.43,1.43,1.43,.812*p,.028,4});
 parts.push_back({-.53*dz+.014,1.99,1.46,.42,.16,.03,5});
 }
 parts.push_back({.045,2.27,1.67,.52,.1,.018,1});
 if(p>.001)parts.back().w=parts.back().h=parts.back().r=.88;
 parts.push_back({-dz+.23,2.32,1.72,.54,.45,.064,6});
 }
 C sample(double x,double y,double grain){
 // Unroll orthographic view; transform to the spinning object's local basis.
 double X=(x*cos(roll)+y*sin(roll)),Y=(y*cos(roll)-x*sin(roll));
 C behind{};double transmit=1;
 for(auto L:parts){
 double sy=(L.z*vc-Y)/vs;
 double u=X*cs-sy*sn,v=-X*sn-sy*cs;
 if(abs(u)>L.w+L.d*tanv||abs(v)>L.h+L.d*tanv||sy < -hypot(L.w,L.h))continue;
 double z=0,diam=0,nx=0,ny=0,nz=1,dist=0,edge=0;bool hit=false;
 double xu,yv;
 for(int it=0;it<40;it++){
 xu=u+sn*z*tanv;yv=v+cs*z*tanv;
 double qx=abs(xu)-L.w+L.r,qy=abs(yv)-L.h+L.r;
 double rx=max(0.,qx),ry=max(0.,qy);double r=hypot(rx,ry);
 dist=r+min(max(qx,qy),0.)-L.r;
 double D=dist;
 if(L.type==4){
 double az=atan2(yv,xu)*20;
 D=min(max(D,abs(sin(az))*.062-.022),r-.97);
 }
 double O=D+L.bevel,H=L.bevel-z;
 double sdf=hypot(max(O,0.),max(H,0.))+min(max(O,H),0.)-L.bevel;
 if(sdf<.00015){
 hit=true;edge=O;
 if(O>0) {
 double f=min(1.,O/L.bevel);
 nz=sqrt(max(0.,1.-sq(f)));nx=f*copysign(rx/(r+.000001),xu);ny=f*copysign(ry/(r+.000001),yv);
 }break;
 }
 z+=sdf*vs+.000045;
 if(z>L.d)break;
 }
 if(!hit)continue;
 double r=hypot(xu,yv),theta=atan2(yv,xu);
 double side=nx*cs-ny*sn;
 double front=-nx*sn-ny*cs;
 double bevel=4*nz*(1-nz);
 double str=sin(z*1090)*.7+sin(z*390)*.7;
 double scuff=noise(int(xu*300+4000),int(yv*300+4000));
 double grain2=(grain*.42+scuff*.8);
 double spread=sin(3*a)*.11;
 // Studio softboxes reflected in the machined face.
 double S=X-.39*sy+spread;
 double light=41+62*gauss((S-1.36)/.83)+39*gauss((S+2.38)/.7)+24*gauss((sy+1.5)/.59)+9*gauss((S+.97)/.21);
 C top=C{1,.959,.95}*(light+grain2*22+sin(r*655)*1.7)+C{1,.49,.32}*(5+8*gauss((S-1.3)/.74));
 C shine=C{1,.958,.92}*(9+gauss((side+.61)/.16)*41+gauss((side-.25)/.25)*13+gauss((side+.935)/.084)*124+gauss((side-.91)/.065)*72+gauss((side+.47)/.09)*19+grain2*8+str);
 shine=shine+heat*(gauss((X-2.32)/.34)*138+gauss((X+1.59)/.31)*32);
 double glint=gauss((X+1.9)/.36)*138+gauss((X-.27)/.19)*72+gauss((X-1.5)/.55)*104+55;
 C col=top*nz+shine*(1-nz)+grey*bevel*glint;
 if(L.type==0||L.type==6){
 double f=L.type==0?L.d-z:z;
 col=col+heat*((12*gauss(f/.19)+155*gauss(f/.027))*(1-nz));
 col=col+grey*(gauss((dist+L.bevel)/.0045)*50);
 if(nz>.999){
 double R=r;double tx=abs(xu),ty=abs(yv);
 double dx=xu-copysign(L.w-.389,xu),dy=yv-copysign(L.h-.389,yv);
 double rr=hypot(dx,dy);
 if(rr<.157){
 double t=atan2(dy,dx)+a;
 if(rr>.134)col=col+grey*(gauss((rr-.143)/.007)*100*sin(t));
 else if(rr>.115)col=grey*5;
 else{
 col=grey*(20+gauss((rr-.098)/.01)*(102-84*cos(2*t))+(1-cos(2*t))*(33+grain2*9));
 double e=rr-.059-.012*cos(6*t-6*a);
 if(e<0)col=grey*4;
 else col=col+grey*(gauss(e/.005)*85);
 }
 }else if(R<1.527){
 double lightDir=sin(theta+a);
 if(R>.446){
 double offset=remainder(R-.465,.096);
 col=col*(.86-.67*gauss(offset/.010))+grey*(gauss((offset+.014)/.008)*max(0.,lightDir)*73+gauss((offset-.014)/.007)*max(0.,-lightDir)*63);
 }else{
 col=col*.78;
 double glyph=min(abs(R-.43)-.007,min(line(tx,ty,.307,.216,.307,-.216),min(line(tx,ty,0,.053,.307,.216),line(tx,ty,0,.053,.307,-.216)))-.013);
 if(glyph<.0)col=col*.205;
 if(glyph>=0)col=col+grey*(gauss(glyph/.006)*44);
 }
 }
 if(L.type==6)col=col*.6+heat*(exp(-sq(r/.92))*183+24);
 }
 if(L.type==6)col=col+heat*((1-nz)*80*gauss(z/.053)+gauss((X-2.13)/.24)*51);
 }else if(L.type==1)col=C{255,78,2}+C{60,102,27}*(.45+.4*cos(4*X)+.22*grain);
 else if(L.type==2){
 double k=lim(.097+(1-nz)*.26+bevel*.5+gauss((dist+.06)/.009)*.45);
 C glass=C{69,39,30}+col*.39+grey*(gauss((S-.86)/.25)*84+gauss((S+2)/.23)*77)+heat*(max(0.,1.51-r)*135);
 behind=behind+glass*(k*transmit);
 transmit*=1-k;continue;
 }else if(L.type==3){
 col=col*copper*1.48+heat*(43+54*gauss(r/.71)+gauss((z-.10)/.012)*190);
 }else if(L.type==4){
 double peak=cos(theta*40);
 if(r<.991)col=heat*(358+202*gauss((r-.841)/.19))+C{62,62,19}*(1+sin(51*theta));
 else col=(col*.44+grey*(17+91*bevel+20*abs(peak)))*copper+heat*(80*gauss((r-1)/.22)+180*gauss((z-L.d)/.18)+17);
 }else if(L.type==5){
 double A=abs(xu),B=abs(yv);
 double track=abs(sin((min(A,B)+floor(max(A,B)*3)*.021)*75.));
 double via=abs(noise(int(A*32),int(B*32)));
 col=col*.20+heat*(17+110*gauss(r/.72));
 if(track<.22||via<.037)if(nz>.98)col=col+copper*(77+68*sin(45*r));
 if(A<.52&&B<.52)col=top*.65+heat*(34+74*gauss((max(A,B)-.49)/.018));
 if(r<.265)col=col+heat*79;
 if(A>.6&&A<1.63&&B<1.3&&remainder(A,.32)<.095&&abs(remainder(B,.46))<.089)if(nz>.98)col=top*.32+grey*(gauss((abs(remainder(B,.46))-.082)/.013)*105);
 }
 return behind+col*transmit;
 }
 return behind;
 }
};
#ifndef MERIDIUS_MATERIALS
int main(int argc,char** argv){
 int start=atoi(argv[1]),end=atoi(argv[2]),w=atoi(argv[3]),h=atoi(argv[4]),aa=atoi(argv[5]);
 #pragma omp parallel for schedule(dynamic)
 for(int i=start;i<=end;++i){
 double p=i>=200?(i%200)/84.:0;
 Cam cam(.74+(i>=200?.018*p:(i*PI/180)),p,i>=400);
 vector<unsigned char> rgb(w*h*3);
 double scale=6.02/w;
 for(int j=0;j<h;j++)for(int k=0;k<w;k++){
 C c{};for(int m=0;m<aa;m++)for(int n=0;n<aa;n++){
 double x=scale*(k-w*.5+(m+.5)/aa),y=scale*(h*.5-j-(n+.5)/aa);
 c=c+cam.sample(x,y,noise(k,j));
 }
 int off=(j*w+k)*3; for(double val:{c.r,c.g,c.b})rgb[off++]=clamp(val/aa/aa,0.,255.);
 }
 unsigned char* data;size_t len=WebPEncodeRGB(rgb.data(),w,h,w*3,i==0||i%200==84?94:82,&data);
 char name[180];sprintf(name,"../render/frames/%d.webp",i);
 auto f=fopen(name,"wb");fwrite(data,1,len,f);fclose(f);WebPFree(data);
 }
}
#endif
