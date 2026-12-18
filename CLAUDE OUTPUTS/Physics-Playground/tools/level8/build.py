#!/usr/bin/env python3
"""Build the Level 8 page from the Level 7 shell plus the Level 8 fragments.

The page is never hand-edited: every change goes in a fragment and comes
through here, so the file on disk always matches the sources beside it.
"""
import io, os, sys
S = os.path.dirname(os.path.abspath(__file__))
P = os.environ.get('PP_PROJECT') or os.path.dirname(os.path.dirname(S))
src = io.open(f'{P}/Physics-Playground-L7_Interactive_v1.html', encoding='utf-8').read()

head, script = src.split('<script>\n', 1)
script = script.rsplit('</script>', 1)[0]
helpers = script[script.index("'use strict';"):script.index('// ---- data: seeded noise')]
narr = script[script.index('// ---- narration'):script.index('// ---- small controls ----')] \
    .replace("const AUDIO_DIR='audio7';", "const AUDIO_DIR='audio8';")
assert 'audio8' in narr and 'o.mr||20' in helpers, 'shell slices look wrong'


def rep(s, a, b):
    assert s.count(a) == 1, (a[:70], s.count(a))
    return s.replace(a, b)


head = rep(head, '<title>Physics Playground Level 7</title>', '<title>Physics Playground Level 8</title>')
head = rep(head, '<em>Level 7</em>', '<em>Level 8</em>')
head = rep(head, '/* level 5 to 7: messy data, meters, circuits and heat */',
           '/* level 5 to 8: messy data, meters, circuits, heat and collisions */')
i0 = head.index('/* Layout:'); i1 = head.index('*/', i0) + 2
head = head[:i0] + ('/* Layout: a straight track of carts. Sticky lesson strip; each lesson is picture + big idea, '
                    'then one panel: the track on the left and what the ledger says on the right (stacked on a phone), '
                    'then three steps: your job, the ideas to use, and your own controls with the page\'s verdict. */') + head[i1:]
f0 = head.index('<p><strong>Physics Playground, Level 7</strong>'); f1 = head.index('</p>', f0) + 4
head = head[:f0] + ('<p><strong>Physics Playground, Level 8</strong> by David Berkowitz, with research from Anthropic Claude, '
                    'images from Google Gemini Nano Banana and narration from Google Gemini text-to-speech. Six lessons on momentum, '
                    'collisions and the one number that survives a crash. Earlier levels: '
                    '<a href="https://claude.ai/artifact/PTzxi4b6AHsBdkhferfwpg">Level 1</a>, '
                    '<a href="https://claude.ai/artifact/5krBuLDXAgTaoudehPhVbV">Level 2</a>, '
                    '<a href="https://claude.ai/artifact/5GMAYJEVCmdnFDZVP9f3Xp">Level 3</a>, '
                    '<a href="https://claude.ai/artifact/XXSKoLkbQExYWobE9tpnDH">Level 4</a>, '
                    '<a href="https://claude.ai/artifact/CPzig3NtRsPXRapHHS8u3Q">Level 5</a>, '
                    '<a href="https://claude.ai/artifact/BBJHEjocEZ2Tq42VpfxEiF">Level 6</a> and '
                    '<a href="https://claude.ai/artifact/EWpg1D1f8dg9JyaLadfERM">Level 7</a>. '
                    'Next: <a href="https://claude.ai/artifact/YNNwu9FFr1PgKcFJHoWJwA">Level 9</a>, '
                    'where the same conserved number comes back spinning.</p>') + head[f1:]

body = ''.join(io.open(f'{S}/{f}', encoding='utf-8').read() for f in ['data8.js', 'lessons8.js']) \
    + narr \
    + ''.join(io.open(f'{S}/{f}', encoding='utf-8').read() for f in ['makers8a.js', 'makers8b.js', 'runner8.js'])
out = head + '<script>\n' + helpers + body + '</script>\n'
dest = sys.argv[1] if len(sys.argv) > 1 else f'{P}/Physics-Playground-L8_Interactive_v1.html'
io.open(dest, 'w', encoding='utf-8').write(out)
print(f'{dest}  {len(out)} bytes')
