"""Wrap the Level 4 page the way the artifact viewer does, so it can be opened from disk and tested.

usage: python3 make_test_page.py out_dir
  The published page has no <html> or viewport of its own, and the viewer adds a [hidden] rule the page
  relies on. This builds out_dir/index.html with that skeleton and links img4/ and audio4/ beside it.
"""
import os, sys
HERE=os.path.dirname(os.path.abspath(__file__));PROJECT=os.path.dirname(HERE)
out=os.path.abspath(sys.argv[1]);os.makedirs(out,exist_ok=True)
page=open(os.path.join(PROJECT,"Physics-Playground-L4_Interactive_v1.html"),encoding="utf-8").read()
skeleton=('<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
          '<style>body{margin:0;font:14px system-ui}img{max-width:100%}[hidden]{display:none!important}</style></head><body>')
open(os.path.join(out,"index.html"),"w",encoding="utf-8").write(skeleton+page+"</body></html>")
for d in ("img4","audio4"):
    link=os.path.join(out,d)
    if os.path.lexists(link): os.remove(link)
    os.symlink(os.path.join(PROJECT,d),link)
print("test page at",os.path.join(out,"index.html"))
