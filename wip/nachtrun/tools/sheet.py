# sheet.py out.jpg cols a.jpg b.jpg … (rows get the height of the tallest)
import sys,cv2,numpy as np
o,c=sys.argv[1],int(sys.argv[2]); w=1600//c; I=[]
for f in sys.argv[3:]: i=cv2.imread(f); I.append(cv2.resize(i,(w,int(i.shape[0]*w/i.shape[1]))))
h=max(i.shape[0] for i in I); I=[np.vstack([i,np.zeros((h-i.shape[0],w,3),'uint8')]) for i in I]
while len(I)%c: I.append(np.zeros((h,w,3),'uint8'))
cv2.imwrite(o,np.vstack([np.hstack(I[k:k+c]) for k in range(0,len(I),c)]),[1,82])
