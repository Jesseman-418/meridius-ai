// Reuse the offline studio renderer for flat textures. The browser supplies
// the changing camera, side walls, bevels, reflections and active lighting.
#define MERIDIUS_MATERIALS
#include "device.cpp"
int main(){
 for(int id : {0,5,4}){
  Cam cam(0,1,false);
  Layer layer{};
  for(auto l:cam.parts)if(l.type==id)layer=l;
  cam.parts={layer};
  cam.vc=cam.tanv=cam.roll=0;cam.vs=1;
  int w=id==0?1600:960,h=round(w*layer.h/layer.w);
  vector<unsigned char> pixels(w*h*3);
  #pragma omp parallel for
  for(int j=0;j<h;j++)for(int i=0;i<w;i++){
    C col{};
    for(int m=0;m<3;m++)for(int n=0;n<3;n++){
     double x=2*layer.w*((i+(m+.5)/3)/w-.5),y=2*layer.h*(.5-(j+(n+.5)/3)/h);
     col=col+cam.sample(x,y,noise(i,j));
    }
    int off=(j*w+i)*3;
    for(double v:{col.r,col.g,col.b})pixels[off++]=clamp(v/9.,0.,255.);
  }
  unsigned char* data;size_t len=WebPEncodeRGB(pixels.data(),w,h,w*3,93,&data);
  char name[40];sprintf(name,"public/metal-%d.webp",id);
  auto f=fopen(name,"wb");fwrite(data,1,len,f);fclose(f);WebPFree(data);
 }
}
