"""keepformat.py: every changed lesson file that was stored as plain json.dumps before goes back to that format, so that a diff shows only real changes."""
import json,subprocess
sh=lambda *a:subprocess.run(a,capture_output=True,text=True).stdout
plain=lambda d:json.dumps(d,ensure_ascii=False,indent=2)
for p in sh('git','diff','--name-only','--','src/content').split():
    old=sh('git','show','HEAD:'+p)
    if old and plain(json.loads(old)).strip()==old.strip():
        new=plain(json.load(open(p)))+old[len(old.rstrip()):]
        open(p,'w').write(new)
