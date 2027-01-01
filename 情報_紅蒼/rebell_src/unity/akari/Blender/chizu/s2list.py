import urllib.request,re,json,sys
B='https://sentinel-cogs.s3.us-west-2.amazonaws.com/'
def ls(p,d='/'):
    o=[];t=''
    while 1:
        x=urllib.request.urlopen(f'{B}?list-type=2&prefix={p}&delimiter={d}{t}',timeout=40).read().decode(); o+=re.findall(r'<Prefix>([^<]+)</Prefix>',x)[1:]
        m=re.search(r'<NextContinuationToken>([^<]*)<',x)
        if not m: return o
        t='&continuation-token='+urllib.parse.quote(m[1],safe='')
import urllib.parse
for t in ('52/R/CS','52/R/CT','52/R/DS','52/R/DT','52/R/CR','52/R/DR'):
    print(t,len(ls('sentinel-s2-l2a-cogs/'+t+'/')))
