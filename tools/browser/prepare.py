"""Prepare accelerated simulation copies only. Original Verilog stays intact."""
import sys,hashlib,json
from pathlib import Path
src,build=map(Path,sys.argv[1:3])
build.mkdir(parents=True,exist_ok=True)
changes={'timer.v':{'299999999':'599999','399999999':'799999'},'blink.v':{'49999999':'99999'}}
inputs=['CargoLift.v','operation.v','request.v','timer.v','blink.v','DISP7SEG_CargoLift.v']
manifest={}
for name in inputs:
    data=(src/name).read_bytes()
    manifest[name]=hashlib.sha256(data).hexdigest()
    for before,after in changes.get(name,{}).items():
        assert data.count(before.encode())==1, name
        data=data.replace(before.encode(),after.encode())
    (build/name).write_bytes(data)
(build/'inputs.json').write_text(json.dumps(manifest,indent=2)+'\n')
