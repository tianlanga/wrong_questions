import os,json,urllib.request,zipfile,pathlib,hashlib
root=pathlib.Path('/tmp/apkdelta');root.mkdir(exist_ok=True)
def apk(artifact,name):
 req=urllib.request.Request(f'https://api.github.com/repos/tianlanga/wrong_questions/actions/artifacts/{artifact}/zip',headers={'Authorization':'Bearer '+os.environ['GH_TOKEN'],'User-Agent':'shiti-delta'})
 with urllib.request.urlopen(req,timeout=180) as src,open(root/(name+'.zip'),'wb') as out:
  import shutil;shutil.copyfileobj(src,out)
 with zipfile.ZipFile(root/(name+'.zip')) as z:
  n=next(x for x in z.namelist() if x.endswith('.apk'));p=root/(name+'.apk');p.write_bytes(z.read(n));return p
old=apk(15465147851,'old');new=apk(15486091826,'new');a=old.read_bytes();b=new.read_bytes();za=zipfile.ZipFile(old);zb=zipfile.ZipFile(new)
def parts(z,data):
 es=sorted(z.infolist(),key=lambda e:e.header_offset);out={}
 for i,e in enumerate(es):
  end=es[i+1].header_offset if i+1<len(es) else z.start_dir;out[e.filename]=(e.header_offset,end-e.header_offset)
 return out
pa=parts(za,a);pb=parts(zb,b);recipe=[]
with zipfile.ZipFile('shiti-0.19-delta.zip','w',zipfile.ZIP_DEFLATED) as out:
 for i,(name,(off,size)) in enumerate(pb.items()):
  data=b[off:off+size];prev=pa.get(name)
  if prev and data==a[prev[0]:sum(prev)]:recipe.append({'copy':list(prev)})
  else:
   key=str(i);out.writestr(key,data);recipe.append({'file':key})
 out.writestr('tail',b[zb.start_dir:]);recipe.append({'file':'tail'})
 out.writestr('recipe.json',json.dumps({'old':hashlib.sha256(a).hexdigest(),'new':hashlib.sha256(b).hexdigest(),'parts':recipe}))
print('Target APK SHA256:',hashlib.sha256(b).hexdigest());print('Delta bytes:',pathlib.Path('shiti-0.19-delta.zip').stat().st_size)
