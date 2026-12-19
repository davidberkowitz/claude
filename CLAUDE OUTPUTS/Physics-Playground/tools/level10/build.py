#!/usr/bin/env python3
"""Build the Level 10 page from the Level 8 shell plus the Level 10 fragments.

The shell (helpers + narration engine) is identical across Levels 8, 9 and 10,
so it is lifted from the Level 8 published page by marker-slicing. The page is
never hand-edited: every change goes in a fragment and comes through here, so
the file on disk always matches the sources beside it.
"""
import io, os, sys
S = os.path.dirname(os.path.abspath(__file__))
P = os.environ.get('PP_PROJECT') or os.path.dirname(os.path.dirname(S))
src = io.open(f'{P}/Physics-Playground-L8_Interactive_v1.html', encoding='utf-8').read()

head, script = src.split('<script>\n', 1)
script = script.rsplit('</script>', 1)[0]
helpers = script[script.index("'use strict';"):script.index('// ---- data: seeded noise')]
narr = script[script.index('// ---- narration'):script.index('// ---- small controls ----')] \
    .replace("const AUDIO_DIR='audio8';", "const AUDIO_DIR='audio10';")
assert 'audio10' in narr and 'o.mr||20' in helpers, 'shell slices look wrong'


def rep(s, a, b):
    assert s.count(a) == 1, (a[:70], s.count(a))
    return s.replace(a, b)


head = rep(head, '<title>Physics Playground Level 8</title>', '<title>Physics Playground Level 10</title>')
head = rep(head, '<em>Level 8</em>', '<em>Level 10</em>')
head = rep(head, '/* level 5 to 8: messy data, meters, circuits, heat and collisions */',
           '/* level 5 to 10: messy data, meters, circuits, heat, collisions and momentum in a plane */')
i0 = head.index('/* Layout:'); i1 = head.index('*/', i0) + 2
head = head[:i0] + ('/* Layout: a top-down air-hockey table. Sticky lesson strip; each lesson is picture + big idea, '
                    'then one panel: the table on the left and the arrows added up on the right (stacked on a phone), '
                    'then three steps: your job, the ideas to use, and your own dials with the page\'s verdict. */') + head[i1:]
f0 = head.index('<p><strong>Physics Playground, Level 8</strong>'); f1 = head.index('</p>', f0) + 4
head = head[:f0] + ('<p><strong>Physics Playground, Level 10</strong> by David Berkowitz, with research from Anthropic Claude, '
                    'images from Google Gemini Nano Banana and narration from Google Gemini text-to-speech. Six lessons on momentum '
                    'as an arrow: how velocities and collisions add up across a flat table. Earlier levels: '
                    '<a href="https://claude.ai/artifact/PTzxi4b6AHsBdkhferfwpg">Level 1</a>, '
                    '<a href="https://claude.ai/artifact/5krBuLDXAgTaoudehPhVbV">Level 2</a>, '
                    '<a href="https://claude.ai/artifact/5GMAYJEVCmdnFDZVP9f3Xp">Level 3</a>, '
                    '<a href="https://claude.ai/artifact/XXSKoLkbQExYWobE9tpnDH">Level 4</a>, '
                    '<a href="https://claude.ai/artifact/CPzig3NtRsPXRapHHS8u3Q">Level 5</a>, '
                    '<a href="https://claude.ai/artifact/BBJHEjocEZ2Tq42VpfxEiF">Level 6</a>, '
                    '<a href="https://claude.ai/artifact/EWpg1D1f8dg9JyaLadfERM">Level 7</a> and '
                    '<a href="https://claude.ai/artifact/N463SnozdnDcpWpHPRxChD">Level 8</a>, '
                    'with Level 9 on spin alongside this one.</p>') + head[f1:]

body = ''.join(io.open(f'{S}/{f}', encoding='utf-8').read() for f in ['data10.js', 'lessons10.js']) \
    + narr \
    + ''.join(io.open(f'{S}/{f}', encoding='utf-8').read() for f in ['makers10a.js', 'makers10b.js', 'runner10.js'])
out = head + '<script>\n' + helpers + body + '</script>\n'
dest = sys.argv[1] if len(sys.argv) > 1 else f'{P}/Physics-Playground-L10_Interactive_v1.html'
io.open(dest, 'w', encoding='utf-8').write(out)
print(f'{dest}  {len(out)} bytes')
