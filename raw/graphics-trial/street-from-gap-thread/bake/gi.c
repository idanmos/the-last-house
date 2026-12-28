// traces sky and sunlight, with two bounces, over the street's height field. in: hf.bin floor.bin sun.txt  out: gi.bin (2 x RGBA8, 400 x 69 x 3)
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#define HW 1600
#define HH 278
#define PX 400
#define PZ 69
#define PL 3
#define NR 160
static float hf[HW][HH],fl[PX][70],sun[5][3];static float vis[PX][PZ][PL],B[5][PX][PZ][PL],B2[5][PX][PZ][PL];static char ok[PX][PZ][PL];static const float LV[3]={0.6,3,6.5};
static float H(float x,float z){int i=x*2,k=z*2;if(i<0||k<0||i>=HW||k>=HH)return -1e9;return hf[i][k];}
static int march(float*p,float*d,float far,float*q){float st=0.35,t=0.3;while(t<far){float x=p[0]+d[0]*t,y=p[1]+d[1]*t,z=p[2]+d[2]*t;if(y>22)return 0;float h=H(x,z);if(y<h){q[0]=p[0]+d[0]*(t-st);q[1]=p[1]+d[1]*(t-st);q[2]=p[2]+d[2]*(t-st);return 1;}t+=st;st=st<1.2?st*1.03:st;}return 0;}
static float look(int s,float*q){float i=q[0]/2-.5,k=q[2]/2-.5;int a=i<0?0:i>PX-1?PX-1:(int)(i+.5),b=k<0?0:k>PZ-1?PZ-1:(int)(k+.5);float g=q[1]-fl[a][b];int l=g<1.8?0:g<4.7?1:2;return B[s][a][b][l];}
int main(){FILE*f=fopen("hf.bin","rb");fread(hf,4,HW*HH,f);fclose(f);f=fopen("floor.bin","rb");fread(fl,4,PX*70,f);fclose(f);f=fopen("sun.txt","r");for(int i=0;i<15;i++)fscanf(f,"%f",&sun[i/5*0+i/3][i%3]);fclose(f);
static float R[NR][3];for(int i=0;i<NR;i++){float y=1-2*(i+.5)/NR,r=sqrtf(1-y*y),a=i*2.399963f;R[i][0]=r*cosf(a);R[i][1]=y;R[i][2]=r*sinf(a);}
for(int it=0;it<2;it++){
#pragma omp parallel for schedule(dynamic,4)
for(int a=0;a<PX;a++)for(int b=0;b<PZ;b++)for(int l=0;l<PL;l++){float p[3]={a*2+1,fl[a][b]+LV[l],b*2+1};ok[a][b][l]=H(p[0],p[2])<p[1]-.05;if(!ok[a][b][l])continue;float v=0,w=0,s[5]={0};
 for(int i=0;i<NR;i++){float q[3];float*d=R[i];float up=.35+.65*(d[1]>0?d[1]:0);if(!march(p,d,d[1]<0?60:90,q)){if(d[1]>0){v+=d[1];}w+=d[1]>0?d[1]:0;if(d[1]>-.05)continue;q[0]=p[0]+d[0]*60;q[1]=p[1];q[2]=p[2]+d[2]*60;continue;}
  w+=d[1]>0?d[1]:0;float wall=q[1]<H(q[0]+d[0]*.7,q[2]+d[2]*.7)-.5?1:0,n[3]={0,1,0};if(wall){if(fabsf(H(q[0]+(d[0]>0?.8:-.8),q[2])-q[1])>.6&&H(q[0]+(d[0]>0?.8:-.8),q[2])>q[1]){n[0]=d[0]>0?-1:1;n[1]=n[2]=0;}else{n[2]=d[2]>0?-1:1;n[1]=0;}}
  for(int j=0;j<5;j++){float c=n[0]*sun[j][0]+n[1]*sun[j][1]+n[2]*sun[j][2],e=0,o[3],t[3]={q[0]+n[0]*.3f,q[1]+.15f+n[1]*.1f,q[2]+n[2]*.3f};if(c>0&&!march(t,sun[j],120,o))e=c;if(it)e+=look(j,q);s[j]+=.5f*e;}}
 vis[a][b][l]=v/(w+1e-6);for(int j=0;j<5;j++)B2[j][a][b][l]=s[j]/NR*2*.8f;}
 // fill what lies inside houses from the nearest open air
 for(int k=0;k<5;k++)for(int a=0;a<PX;a++)for(int b=0;b<PZ;b++)for(int l=0;l<PL;l++)if(!ok[a][b][l]){float n=0,v=0,s[5]={0};for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){int c=a+i,d=b+j;if(c<0||d<0||c>=PX||d>=PZ||!ok[c][d][l]||ok[c][d][l]==2+k)continue;n++;v+=vis[c][d][l];for(int q=0;q<5;q++)s[q]+=B2[q][c][d][l];}if(n){vis[a][b][l]=v/n;for(int q=0;q<5;q++)B2[q][a][b][l]=s[q]/n;ok[a][b][l]=2+k;}else if(k==4){vis[a][b][l]=.5;}}
 memcpy(B,B2,sizeof B);}
f=fopen("gi.bin","wb");float mx=0,mv=0;for(int t=0;t<2;t++)for(int l=0;l<PL;l++)for(int b=0;b<PZ;b++)for(int a=0;a<PX;a++){float c[4];if(!t){c[0]=vis[a][b][l];for(int j=0;j<3;j++)c[j+1]=sqrtf(B[j][a][b][l]);}else{c[0]=sqrtf(B[3][a][b][l]);c[1]=sqrtf(B[4][a][b][l]);c[2]=(fl[a][b]+110)/125;c[3]=1;}for(int j=0;j<4;j++){float v=c[j]<0?0:c[j]>1?1:c[j];fputc((int)(v*255+.5),f);}if(!t&&c[2]>mx)mx=c[2];mv+=vis[a][b][l];}printf("max sqrt bounce 9h %f, mean vis %f\n",mx,mv/2/(PX*PZ*PL));}
