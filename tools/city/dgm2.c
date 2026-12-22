// xyz text on stdin -> <out> 1000x1000 int16 (cm, mean of 2x2 m), row 0 = north. args: e0(km) n0(km) out
#include <stdio.h>
#include <stdlib.h>
#include <stdint.h>
#include <string.h>
static double num(char**p){char*s=*p;while(*s==' '||*s=='\t'||*s==','||*s==';')s++;int neg=0;if(*s=='-'){neg=1;s++;}double v=0;while(*s>='0'&&*s<='9')v=v*10+*s++-'0';if(*s=='.'){s++;double f=.1;while(*s>='0'&&*s<='9'){v+=f*(*s++-'0');f*=.1;}}*p=s;return neg?-v:v;}
int main(int c,char**a){double e0=atof(a[1])*1000,n0=atof(a[2])*1000;static float s[1000000];static uint8_t n[1000000];static char L[256];long k=0;while(fgets(L,256,stdin)){char*p=L;if(!((*p>='0'&&*p<='9')||*p==' '))continue;double x=num(&p),y=num(&p),z=num(&p);int i=(int)((x-e0)/2),j=(int)((n0+2000-y)/2);if(j==1000)j=999;if(i<0||j<0||i>999||j>999)continue;s[j*1000+i]+=z;n[j*1000+i]++;k++;}
static int16_t o[1000000];for(int i=0;i<1000000;i++)o[i]=n[i]?(int16_t)(s[i]/n[i]*100+.5):-32768;FILE*f=fopen(a[3],"wb");fwrite(o,2,1000000,f);fclose(f);printf("%s %ld\n",a[3],k);}
