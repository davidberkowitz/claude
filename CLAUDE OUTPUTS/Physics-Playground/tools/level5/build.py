"""Rebuild the Level 5 page from its fragments.

usage: python3 build.py [out_file]
  Takes the page shell, styles, helpers and narration code from the Level 4 page, adds the Level 5 fragments in this
  folder (data, lessons, the six lesson makers, the runner), and writes Physics-Playground-L5_Interactive_v1.html
  next to it, or to out_file. Edit the fragments here, never the built page, or the two drift apart.
"""
import os,re,sys
S=os.path.dirname(os.path.abspath(__file__))
P=os.path.dirname(os.path.dirname(S))
src=open(f'{P}/Physics-Playground-L4_Interactive_v1.html').read()
head,script=src.split('<script>\n',1);script=script.rsplit('</script>',1)[0]
helpers=script[script.index("'use strict';"):script.index('// ---- lessons ----')]
n0=script.index('// ---- narration');n1=script.index('// ---- scenes')
helpers=helpers.replace('const ml=o.ml||48,mr=12,mt=12,mb=34;','const ml=o.ml||48,mr=o.mr||20,mt=12,mb=34;')
assert 'o.mr||20' in helpers
narr=script[n0:n1].replace("const AUDIO_DIR='audio4';","const AUDIO_DIR='audio5';")
assert "audio5" in narr
def rep(s,a,b):
    assert s.count(a)==1,(a[:60],s.count(a));return s.replace(a,b)
head=rep(head,'<title>Physics Playground Level 4</title>','<title>Physics Playground Level 5</title>')
head=rep(head,'<em>Level 4</em>','<em>Level 5</em>')
i0=head.index('/* Layout:');i1=head.index('*/',i0)+2
head=head[:i0]+"/* Layout: a lab bench for messy data. Sticky lesson strip; each lesson is picture + big idea, then one panel: a scene on the left and your data on the right (stacked on a phone), then three steps: your task, the ideas to use, and your own controls with the page's verdict. */"+head[i1:]
f0=head.index('<p><strong>Physics Playground, Level 4</strong>');f1=head.index('</p>',f0)+4
head=head[:f0]+'<p><strong>Physics Playground, Level 5</strong> by David Berkowitz, with research from Anthropic Claude, images from Google Gemini Nano Banana and narration from Google Gemini text-to-speech. Six lessons on working with real, messy data. Earlier levels: <a href="https://claude.ai/artifact/PTzxi4b6AHsBdkhferfwpg">Level 1</a>, <a href="https://claude.ai/artifact/5krBuLDXAgTaoudehPhVbV">Level 2</a>, <a href="https://claude.ai/artifact/5GMAYJEVCmdnFDZVP9f3Xp">Level 3</a> and <a href="https://claude.ai/artifact/XXSKoLkbQExYWobE9tpnDH">Level 4</a>.</p>'+head[f1:]
css="""/* level 5: messy data */
.ctrls{display:grid;gap:10px}
.rrow{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center}
.rrow .lab{min-width:9.5em}
.rrow input[type=range]{width:min(300px,80vw);accent-color:var(--s2)}
.rrow input[type=number]{font:inherit;font-family:var(--mono);font-weight:700;width:7em;padding:8px 10px;border-radius:10px;border:1px solid var(--line);background:var(--panel2);color:var(--ink)}
.val{font-family:var(--mono);font-weight:700;color:var(--teal)}
.stats{display:flex;flex-wrap:wrap;gap:4px 14px;font-family:var(--mono);font-size:.88rem;margin:0}
.stat b{color:var(--teal)}
.chips{display:flex;flex-wrap:wrap;gap:6px}
.rule code{white-space:normal;overflow-wrap:anywhere;font-size:.9rem}
.scroll{max-height:210px;overflow:auto;border:1px solid var(--line);border-radius:10px}
.scroll table{width:100%;border-collapse:collapse;font-family:var(--mono);font-size:.85rem;font-variant-numeric:tabular-nums}
.scroll th{position:sticky;top:0;background:var(--panel2);text-align:left;padding:5px 10px;font-size:.74rem;letter-spacing:.04em;text-transform:uppercase;color:var(--muted)}
.scroll td{padding:3px 10px;border-top:1px solid var(--line)}
.scroll tr.bad td{color:var(--bad);font-weight:700}
"""
head=rep(head,'@media (prefers-reduced-motion: reduce)',css+'@media (prefers-reduced-motion: reduce)')
body=open(f'{S}/data.js').read()+open(f'{S}/lessons.js').read()+narr+open(f'{S}/makers_a.js').read()+open(f'{S}/makers_b.js').read()+open(f'{S}/runner5.js').read()
out=head+'<script>\n'+helpers+body+'</script>\n'
open(sys.argv[1] if len(sys.argv)>1 else f'{P}/Physics-Playground-L5_Interactive_v1.html','w').write(out)
print('wrote',len(out))
