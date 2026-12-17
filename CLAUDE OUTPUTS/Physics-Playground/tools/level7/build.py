"""Rebuild the Level 7 page from its fragments.

usage: python3 build.py [out_file]
  Takes the page shell, styles, helpers and narration code from the Level 6 page, adds the Level 7 fragments in this
  folder (data, lessons, the six lesson makers, the runner), and writes Physics-Playground-L7_Interactive_v1.html
  next to it, or to out_file. Edit the fragments here, never the built page, or the two drift apart.
"""
import os,sys
S=os.path.dirname(os.path.abspath(__file__))
P=os.environ.get('PP_PROJECT') or os.path.dirname(os.path.dirname(S))
src=open(f'{P}/Physics-Playground-L6_Interactive_v1.html').read()
head,script=src.split('<script>\n',1);script=script.rsplit('</script>',1)[0]
helpers=script[script.index("'use strict';"):script.index('// ---- data: seeded noise')]
narr=script[script.index('// ---- narration'):script.index('// ---- small controls ----')].replace("const AUDIO_DIR='audio6';","const AUDIO_DIR='audio7';")
assert "audio7" in narr and 'o.mr||20' in helpers
def rep(s,a,b):
    assert s.count(a)==1,(a[:60],s.count(a));return s.replace(a,b)
head=rep(head,'<title>Physics Playground Level 6</title>','<title>Physics Playground Level 7</title>')
head=rep(head,'<em>Level 6</em>','<em>Level 7</em>')
head=rep(head,'/* level 5 and 6: messy data, meters and circuits */','/* level 5 to 7: messy data, meters, circuits and heat */')
i0=head.index('/* Layout:');i1=head.index('*/',i0)+2
head=head[:i0]+"/* Layout: a kitchen bench with a thermometer. Sticky lesson strip; each lesson is picture + big idea, then one panel: the apparatus on the left and what the numbers say on the right (stacked on a phone), then three steps: your job, the ideas to use, and your own controls with the page's verdict. */"+head[i1:]
f0=head.index('<p><strong>Physics Playground, Level 6</strong>');f1=head.index('</p>',f0)+4
head=head[:f0]+'<p><strong>Physics Playground, Level 7</strong> by David Berkowitz, with research from Anthropic Claude, images from Google Gemini Nano Banana and narration from Google Gemini text-to-speech. Six lessons on heat, temperature and where the energy goes. Earlier levels: <a href="https://claude.ai/artifact/PTzxi4b6AHsBdkhferfwpg">Level 1</a>, <a href="https://claude.ai/artifact/5krBuLDXAgTaoudehPhVbV">Level 2</a>, <a href="https://claude.ai/artifact/5GMAYJEVCmdnFDZVP9f3Xp">Level 3</a>, <a href="https://claude.ai/artifact/XXSKoLkbQExYWobE9tpnDH">Level 4</a>, <a href="https://claude.ai/artifact/CPzig3NtRsPXRapHHS8u3Q">Level 5</a> and <a href="https://claude.ai/artifact/BBJHEjocEZ2Tq42VpfxEiF">Level 6</a>.</p>'+head[f1:]
body=''.join(open(f'{S}/{f}').read() for f in ['data7.js','lessons7.js'])+narr+''.join(open(f'{S}/{f}').read() for f in ['makers7a.js','makers7b.js','runner7.js'])
out=head+'<script>\n'+helpers+body+'</script>\n'
open(sys.argv[1] if len(sys.argv)>1 else f'{P}/Physics-Playground-L7_Interactive_v1.html','w').write(out)
print('wrote',len(out))
