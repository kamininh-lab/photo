# 空中写真の「組」ごとの色のちがいを、本島の組にそろえる。加計呂麻島と まわりの小島は、暗くて影が赤茶の別の組、請島と与路島は、緑の強い別の組で撮られている
# （そのまま色を合わせると、山の影が赤くなり、組の境で海の色が折れる）。数字は、森と浅い海の色の分布（10・50・90・98 %）をくらべて出した
import numpy as np
from scipy import ndimage as nd
def kurai(x,y):      # 加計呂麻の組。x y は z15 の全体の画素から、photo15 のすみを引いた物
    return ((y>=9050)&(y<9422)&(x<1497))|((y>=9422)&(y<10493)&(x<3398))|((y>=10493)&(y<10850)&(x<3874))|((y>=10850)&(y<11565)&(x<4350))|((y>=11565)&(y<11921)&(x<4825))|((y>=11921)&(y<13354)&(x<6248)&~((y>=12648)&(x<2456)))
def uke(x,y): return (y>=12648)&(x<4900)&~kurai(x,y)
MORI=(np.array([1.37,1.27,1.20]),np.array([22.,35,44])); UMI=(np.array([1.16,1.05,.95]),np.array([19.,30.6,46])); UM2=(np.array([1.11,1.13,1.22]),np.array([8.4,-6.,2])); UU2=(np.array([.82,1.,1.12]),np.array([22.,0,1.5]))
K=0      # いちばん最後に直した絵の、加計呂麻の組の所（森の色を、衛星にそろえる強さに使う）
def naosu(f,x,y,sd):
    global K
    k=kurai(x,y); u=uke(x,y); K=k*1.
    if not (k.any() or u.any()): return f
    ok=f.sum(-1)>12; r=np.clip(sd/8+.5,0,1)[...,None]; g=lambda a:f*a[0]+a[1]; o=f.copy()
    for m,A,B in ((k,MORI,UMI),(u,UM2,UU2)):
        m=m&ok; o[m]=(g(A)*r+g(B)*(1-r))[m]
    # 組の境は、1〜2 画素の暗い線になっているので、両がわの色でうめる
    e=max(1,int(round(1.3/max(abs(float(x[0,1]-x[0,0])),.05)))); b=np.zeros(k.shape,bool)
    for m in (k,u):
        if m.any() and not m.all(): b|=nd.binary_dilation(m,iterations=e)&~nd.binary_erosion(m,iterations=e,border_value=1)
    if b.any(): w=(~b&ok)*1.; g=nd.gaussian_filter(w,e*1.5)+1e-4; c=np.stack([nd.gaussian_filter(o[...,i]*w,e*1.5)/g for i in range(3)],-1); o[b&ok]=c[b&ok]
    return np.clip(o,0,255)
