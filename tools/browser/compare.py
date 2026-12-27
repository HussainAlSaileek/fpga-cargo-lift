"""Check browser WASM against matching six-file Verilator model plus explicit expectations."""
from pathlib import Path
import random,subprocess,sys,os,base64
from playwright.sync_api import sync_playwright
build=Path(sys.argv[1]).resolve()
vectors=[]
# Mask bits 0..5 = floor1..floor3, EN, emergency, asynchronous reset.
def v(mask,n,**expect):
    vectors.append((mask,n,expect))
v(40,2,state=0,floor=1)
v(8,2)
v(12,1,req=0)
v(8,1,req=0)
v(8,1,req=1,start=1,requested=3,state=0)
v(8,1,state=1,dest=3,updown=1)
v(8,300000,c4=300000)
v(24,99999,pause=1,c4=300000,updown=5,L=0)
v(24,1,L=1,R=1)
v(24,100000,L=0,R=0)
v(8,499999,done=1,floor=1)
v(0,12000,done=0,floor=1,c4=799999)
v(8,1,floor=2,dest=3,x2=1)
v(8,800000,floor=3,state=2)
v(8,600000,state=3)
v(8,800000,state=4)
# Hold floor 1 through the closing boundary. A fresh edge is needed.
v(9,400000,state=4)
v(9,200010,state=0,floor=3)
v(8,8)
v(9,4,state=1,updown=2,dest=1)
v(8,800000,floor=2)
v(8,800000,floor=1,state=2)
v(56,0,state=0,updown=0,L=0,R=0)
v(8,5)
v(15,4,state=2,requested=1)
v(8,2000000,state=0)
# Press in the last clock of Closing. The synchronizer delivers it after idle.
v(9,4,state=2)
v(8,1999999,state=4)
v(12,1,state=0)
v(8,3,state=1,dest=3)
v(40,1)
v(8,5)
v(4,4,state=0)
v(8,4,state=0)
# Intermediate scan phases, button masks and pauses at deterministic intervals.
rand=random.Random(203)
for i in range(512):
    bits=rand.randrange(8)
    if rand.random()<0.85: bits|=8
    if rand.random()<0.13: bits|=16
    if rand.random()<0.025: bits|=32
    v(bits,rand.choice([0,1,2,3,5,17,2499,2500,2501,19000]))
stim=''.join(f'{m} {n}\n' for m,n,_ in vectors)
native=subprocess.check_output([build/'obj_dir/VCargoLift'],input=stim,text=True)
ref=[list(map(int,line.split())) for line in native.splitlines() if line and line[0].isdigit()]
names='state updown floor dest next req requested pause start four done active saved c3 c4 x1 x2 L R an seg'.split()
assert len(ref)==len(vectors)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME') or None)
    page=b.new_page()
    if len(sys.argv)>2:
        page.goto(Path(sys.argv[2]).resolve().as_uri())
        page.wait_for_function('typeof rtlBytes !== "undefined"')
        encoded=page.evaluate('rtlBytes')
        assert base64.b64decode(encoded)==(build/'lift.wasm').read_bytes()
    else:
        encoded=base64.b64encode((build/'lift.wasm').read_bytes()).decode()
    rows,ms=page.evaluate("""async ([encoded,tests])=>{
      const data=Uint8Array.from(atob(encoded),x=>x.charCodeAt(0));
      const {instance}=await WebAssembly.instantiate(data,{});
      const d=instance.exports; d.__wasm_call_ctors();
      const start=performance.now();
      const rows=tests.map(([m,n])=>{d.advance(m,n);return Array.from({length:21},(_,i)=>d.read_signal(i))});
      return [rows,performance.now()-start]
    }""",[encoded,vectors])
    print('Chromium',b.version)
    b.close()
for idx,((m,n,expect),actual,refrow) in enumerate(zip(vectors,rows,ref)):
    for key,x,y in zip(names,actual,refrow):
        assert x==y,(idx,m,n,key,x,y,actual,refrow)
        if key in expect: assert x==expect[key],(idx,key,x,expect[key])
    assert set(expect)<=set(names)
print(f'PASS {len(rows)} checkpoints x {len(names)} signals, {sum(len(v[2]) for v in vectors)} explicit expectations')
print(f'{sum(n for _,n,_ in vectors)} clocks, {ms} ms in WASM including snapshots (local measurement only)')
