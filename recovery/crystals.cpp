#include<cmath>
#include<cstdio>
#include<algorithm>
using namespace std;
constexpr int N=256,R=256,W=N*8;
unsigned char sheet[W][W][3];
double pi=M_PI;
int main(){
for(int k=0;k<64;k++){
 static double buf[512][512][3];
 for(auto& row:buf)for(auto&p:row){p[0]=16;p[1]=28;p[2]=64;}
 double phase=2*pi*k/64;
 for(int i=0;i<220;i++){
 double y=(i+.5)/110.-1,m=sqrt(1-y*y);
 for(int j=0;j<24;j++){
 double a=(j*2*pi+phase+i*2.39996323)/24,x=m*sin(a),z=m*cos(a);
 if(z<.01)continue;
 double X=(x+1)*R,Y=(y+1)*R,r=R*.026;
 double wave=sin(4*y+phase+x*2)*.67+.33*sin(6*x-phase);
 double shiny=pow(max(0.,cos(i*71+phase*2+a*3)),14.);
 double l=.55+.23*z-.14*(x+y)+.21*sin(i*123.+a*7)+.32*shiny;
 double col[]={65+77*max(0.,wave),100+80*max(0.,-wave),242};
 if(wave>.85){col[0]=245;col[1]=172;col[2]=75;}
 for(int v=max(0,int(Y-r));v<=min(511,int(Y+r));v++)
 for(int u=max(0,int(X-r));u<=min(511,int(X+r));u++){
 double dy=(v-Y)/m/r,dx=((u-X)/r*m+x*y*dy/m)/z,d=dx*dx+dy*dy;
 if(d>1)continue;
 double s=.8+.34*cos(10*atan2(dy,dx)+phase*2+i);
 for(int b=0;b<3;b++)buf[v][u][b]=min(255.,col[b]*s*l+(d<.1?148:d>.78?62:0)+shiny*65);
 }
 if(shiny>.97&&z>.44)for(int v=-23;v<=23;v++)for(int u=-23;u<=23;u++){
 double f=exp(-abs(u*v)*.21-hypot(u,v)*.125)*(shiny-.97)*15000;
 for(auto& b:buf[int(Y)+v][int(X)+u])b=min(255.,b+f);}
 }}
 for(int y=0;y<N;y++)for(int x=0;x<N;x++)for(int b=0;b<3;b++){
 double s=0;for(int v=0;v<2;v++)for(int u=0;u<2;u++)s+=buf[2*y+v][2*x+u][b];
 sheet[y+k/8*N][x+k%8*N][b]=s/4;}
}
printf("P6\n%d %d\n255\n",W,W);fwrite(sheet,1,sizeof sheet,stdout);
}
