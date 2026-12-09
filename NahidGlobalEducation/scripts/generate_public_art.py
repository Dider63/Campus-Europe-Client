"""Generate original, offline-friendly SVG destination artwork for the public website."""
from pathlib import Path
from html import escape
assets=Path(__file__).resolve().parents[1]/'src/main/resources/static/images/public'
assets.mkdir(parents=True,exist_ok=True)

hero='''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 610" role="img" aria-label="Illustration of a graduating student and international university campus">
<defs><linearGradient id="ring" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#bde4e9"/><stop offset="1" stop-color="#e7eef6"/></linearGradient><linearGradient id="gown" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#123e66"/><stop offset="1" stop-color="#082940"/></linearGradient><linearGradient id="shirt" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#dce7eb"/></linearGradient><linearGradient id="ground" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#c6e6e4"/><stop offset="1" stop-color="#94cbca"/></linearGradient></defs>
<ellipse cx="378" cy="297" rx="273" ry="269" fill="url(#ring)" opacity=".74"/><circle cx="385" cy="285" r="215" fill="#d9f0ef" opacity=".6"/>
<path d="M110 510Q320 464 603 510L635 590H60Z" fill="url(#ground)"/><path d="M74 556Q375 512 657 560" stroke="#a3cfcd" stroke-width="5" fill="none"/>
<!-- university building -->
<g transform="translate(394 230)"><rect x="15" y="73" width="205" height="224" rx="5" fill="#f2ede1"/><rect x="25" y="99" width="186" height="194" fill="#dae6e7"/><path d="M0 76L119 3L238 76Z" fill="#154764"/><path d="M16 72L118 18L221 72Z" fill="#e6ae63"/><rect x="13" y="70" width="212" height="15" rx="3" fill="#fff9e8"/><rect x="13" y="275" width="212" height="15" fill="#fff7e8"/><g fill="#fffdf6" stroke="#b6cdd5" stroke-width="2"><rect x="33" y="106" width="29" height="171" rx="8"/><rect x="79" y="106" width="29" height="171" rx="8"/><rect x="126" y="106" width="29" height="171" rx="8"/><rect x="173" y="106" width="29" height="171" rx="8"/></g><rect x="95" y="221" width="43" height="58" fill="#1f5a78"/><path d="M109 221v-20q8-13 15 0v20" fill="#d8b476"/></g>
<!-- flying shapes -->
<g fill="none" stroke="#91bfc3" stroke-width="3" opacity=".7"><path d="M133 110q-16-13-28 0m27-1q12-12 25-1"/><path d="M550 108q-13-8-21 0m20 0q8-8 19 0"/></g><circle cx="165" cy="221" r="10" fill="#e5b46b" opacity=".85"/><circle cx="619" cy="186" r="7" fill="#1c94a0" opacity=".7"/>
<!-- graduation portrait shadow -->
<ellipse cx="295" cy="541" rx="210" ry="35" fill="#2e727e" opacity=".13"/>
<!-- shoulders and gown -->
<path d="M144 535Q150 414 208 387L271 365L343 368Q420 385 460 471L483 572H109Z" fill="url(#gown)"/>
<path d="M255 380l38 96 43-99 32 14-57 166-75-165Z" fill="#f4f9fa"/><path d="M254 385L294 457 269 492 216 388Z" fill="#e5b257"/><path d="M338 384L296 457l26 35 57-104Z" fill="#e5b257"/>
<path d="M133 525Q117 452 166 427L215 413 224 501 196 572H111Z" fill="#12476c"/><path d="M461 525Q469 452 421 426L376 408 370 503 396 572H484Z" fill="#154f77"/>
<!-- neck -->
<path d="M270 333h65v57q-33 35-65 0Z" fill="#c58d68"/>
<!-- hair behind face -->
<path d="M229 225Q210 157 277 138q90-26 109 67l-7 132q-6 36-23 52l-110-10q-35-38-32-92Z" fill="#172f38"/>
<!-- face -->
<path d="M237 213Q240 153 297 156q68 0 74 70l-11 89q-18 47-62 49-45-2-63-54Z" fill="#dcaa87"/>
<path d="M237 245Q245 210 245 184q28 21 50 20 37 2 59-22 16 36 18 55l-7-51q-30-62-95-39-33 10-42 49Z" fill="#223b42"/>
<path d="M257 257q13-9 28-2m24-1q16-9 29 1" stroke="#523e37" stroke-width="4" stroke-linecap="round" fill="none"/><circle cx="274" cy="266" r="3.6" fill="#273941"/><circle cx="323" cy="265" r="3.6" fill="#273941"/><path d="M298 268l-6 25q9 5 16 0" fill="none" stroke="#b97d63" stroke-width="3" stroke-linecap="round"/><path d="M277 313q22 18 45 0" fill="none" stroke="#aa5f59" stroke-width="4" stroke-linecap="round"/>
<!-- academic cap -->
<path d="M207 173L293 133 395 174 306 210Z" fill="#0b2e4c"/><path d="M206 173v-16L292 111l104 48v15l-90 38Z" fill="#184d6d"/><path d="M250 187q53-24 107 0v19q-54 27-107 0Z" fill="#0e344c"/><path d="M389 166l24 93" stroke="#e7ad55" stroke-width="5" stroke-linecap="round"/><path d="M412 250l-10 27h25Z" fill="#e6b258"/>
<!-- rolled diploma -->
<g transform="translate(377 461) rotate(-27)"><rect x="0" y="0" width="39" height="113" rx="15" fill="url(#shirt)"/><rect x="-2" y="45" width="43" height="17" rx="3" fill="#e3aa5a"/><rect x="8" y="45" width="8" height="17" fill="#c58539"/></g>
<!-- foreground botanical -->
<path d="M76 586Q98 521 84 476m-2 73q-35-10-37-43m38 36q39-16 41-48" fill="none" stroke="#1f8c86" stroke-width="7" stroke-linecap="round"/><path d="M550 586q15-55 44-85m-35 55q41-21 43-47" fill="none" stroke="#388e88" stroke-width="7" stroke-linecap="round"/>
</svg>'''
(assets/'graduate-hero.svg').write_text(hero)

countries=[
 ('australia','#9cd9e5','#2c90b1','#e3ac7d','sydney'),
 ('united-kingdom','#a4bad9','#456d9e','#c5a88d','london'),
 ('united-states','#accfe4','#608aaa','#da9b78','statue'),
 ('canada','#b2dce0','#5898ad','#acb4c9','tower'),
 ('ireland','#a6d7ca','#4d8c88','#c3a98d','castle'),
 ('new-zealand','#c1dfde','#628b9c','#85bcb3','mountain'),
 ('malaysia','#a9d7e0','#3a88a0','#d8a17c','twins'),
 ('japan','#ffc9b5','#b87e92','#c8c0aa','pagoda'),
 ('europe','#c9d5e6','#7798c3','#c7b29e','eiffel'),
 ('dubai','#e4cebd','#b89b86','#d0af87','burj'),
 ('indonesia','#aedbd1','#4f9b87','#af9e83','temple'),
 ('germany','#c5d9e5','#709ba8','#c6b29b','castle'),
]
landmarks={
'sydney':'<g fill="#f5f4e8" stroke="#d6dcdf" stroke-width="4"><path d="M65 439Q145 283 197 431Z"/><path d="M170 433Q235 287 290 432Z"/><path d="M258 427Q316 319 350 432Z"/></g><rect x="54" y="435" width="310" height="15" rx="4" fill="#fafaf4"/>',
'london':'<rect x="120" y="229" width="80" height="265" fill="#d7bc96"/><path d="M115 228l45-76 45 76Z" fill="#43536e"/><rect x="136" y="246" width="48" height="53" fill="#f4e1b5" stroke="#8b8a85" stroke-width="5"/><circle cx="160" cy="273" r="15" fill="#faf8e8" stroke="#6f7d8a" stroke-width="3"/><rect x="109" y="353" width="102" height="15" fill="#8a8b92"/><rect x="236" y="355" width="122" height="131" fill="#e9ddd0"/><rect x="253" y="372" width="23" height="40" fill="#6d97b0"/><rect x="292" y="372" width="23" height="40" fill="#6d97b0"/>',
'statue':'<path d="M145 479l30-139 14-16 28 10 25 145Z" fill="#79ad9e"/><path d="M153 351l25-45 12-63 15 64 37 41-38-7-13 35Z" fill="#7eb7a6"/><circle cx="195" cy="294" r="19" fill="#8bc4b2"/><path d="M195 275l-15-50 14 8 12-48 9 53 16-7-16 57" fill="#85bcad"/><rect x="128" y="466" width="142" height="26" fill="#d6c9b5"/><rect x="95" y="492" width="207" height="25" fill="#8ca0a3"/>',
 'tower':'<path d="M197 136l-15 340h31Z" fill="#e2e1dd"/><rect x="158" y="271" width="82" height="22" rx="8" fill="#a9c0cc"/><rect x="169" y="256" width="60" height="19" fill="#d9e7e6"/><rect x="191" y="103" width="9" height="166" fill="#d4e3e5"/><rect x="288" y="330" width="84" height="159" fill="#e9ded1"/><rect x="298" y="333" width="12" height="150" fill="#a2cad1"/><rect x="332" y="333" width="12" height="150" fill="#a2cad1"/>',
 'castle':'<path d="M97 477V308h245v169" fill="#e6dfcf"/><path d="M80 310l49-73 41 73m79-1 42-89 54 89" fill="#646e74"/><rect x="118" y="347" width="43" height="60" fill="#8bb9ba"/><rect x="235" y="347" width="43" height="60" fill="#8bb9ba"/><path d="M185 477v-92q19-22 39 0v92" fill="#688f94"/>',
 'mountain':'<path d="M27 470L198 161l166 309Z" fill="#5a8796"/><path d="M111 316l87-155 97 173-64-40-31 17-37-34Z" fill="#f1f6ee"/><path d="M290 480l103-225 137 225Z" fill="#7095a4"/><path d="M349 353l44-98 65 120-51-30-27 12Z" fill="#f8f8ed"/>',
 'twins':'<rect x="113" y="216" width="77" height="285" fill="#e5e3d6"/><rect x="245" y="216" width="77" height="285" fill="#e5e3d6"/><path d="M115 214l36-79 36 79m59 0 39-79 35 79" fill="#b8d6d5"/><path d="M150 139V95m134 44V95" stroke="#fffaf0" stroke-width="7"/><path d="M190 310q30-26 55 0" fill="none" stroke="#f1ead5" stroke-width="12"/><g stroke="#90aeb8" stroke-width="4"><path d="M127 248h52m-52 37h52m-52 39h52m-52 41h52m-52 42h52m78-159h52m-52 37h52m-52 39h52m-52 41h52m-52 42h52"/></g>',
 'pagoda':'<circle cx="339" cy="182" r="98" fill="#f5c1ac" opacity=".83"/><rect x="114" y="285" width="200" height="210" fill="#e8d9c9"/><path d="M83 307l131-69 130 69Z" fill="#3f5965"/><path d="M97 367l119-66 112 66Z" fill="#4c6270"/><path d="M115 428l103-62 96 62Z" fill="#526b72"/><rect x="205" y="207" width="22" height="285" fill="#7c7375"/><rect x="150" y="435" width="48" height="54" fill="#667d7e"/><rect x="241" y="435" width="48" height="54" fill="#667d7e"/>',
 'eiffel':'<path d="M211 164l-90 336h180Z" fill="none" stroke="#566d7d" stroke-width="18"/><path d="M193 242h38m-73 91h111m-151 88h189" stroke="#566d7d" stroke-width="15"/><path d="M211 150v-52" stroke="#536e7e" stroke-width="8"/><path d="M156 458q51-90 107 0" fill="none" stroke="#566d7d" stroke-width="11"/>',
 'burj':'<path d="M194 505l18-330 22-88 21 88 18 330Z" fill="#dce8e6"/><path d="M230 92V45" stroke="#dce8e6" stroke-width="7"/><path d="M168 485V290l35-20v215m71 0V280l32 26v179" fill="#c8d6d5"/><path d="M198 211h60m-68 70h76m-88 80h100m-101 73h104" stroke="#8bb2b8" stroke-width="6"/>',
 'temple':'<rect x="106" y="362" width="220" height="131" fill="#dfd3bc"/><path d="M100 362l116-99 117 99Z" fill="#62686b"/><path d="M131 263l85-76 89 76Z" fill="#808581"/><path d="M168 187l48-64 50 64Z" fill="#90928b"/><rect x="198" y="388" width="39" height="103" fill="#788f8b"/><path d="M95 485h250" stroke="#e9e2d3" stroke-width="15"/>',
 'castle':'<rect x="112" y="289" width="232" height="210" fill="#e3d2b6"/><rect x="132" y="247" width="58" height="250" fill="#e9dac1"/><rect x="273" y="235" width="57" height="262" fill="#e9dac1"/><path d="M122 248l39-88 40 88m61-12 39-105 39 105" fill="#687a85"/><path d="M198 301l30-82 30 82Z" fill="#71838b"/><path d="M198 498V394q29-30 59 0v104" fill="#829fa9"/>',
}
for slug,sky,sky2,ground,kind in countries:
 svg=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 620" role="img" aria-label="Illustrated study destination {escape(slug.replace('-',' ').title())}"><defs><linearGradient id="sky" x1=".15" y1="0" x2=".8" y2="1"><stop stop-color="{sky}"/><stop offset="1" stop-color="{sky2}"/></linearGradient><linearGradient id="earth" x1="0" y1="0" x2="0" y2="1"><stop stop-color="{ground}"/><stop offset="1" stop-color="#5a9b9f"/></linearGradient></defs><rect width="520" height="620" fill="url(#sky)"/><circle cx="407" cy="116" r="68" fill="#fff3d7" opacity=".53"/><g fill="#fff" opacity=".24"><ellipse cx="115" cy="115" rx="89" ry="20"/><ellipse cx="420" cy="270" rx="110" ry="18"/></g><path d="M0 424q77-94 155-27t171-25 194 16V620H0Z" fill="#d7e1d4" opacity=".44"/><path d="M0 485Q102 434 199 478T520 461V620H0Z" fill="url(#earth)"/><g transform="translate(35 23)">{landmarks[kind]}</g><path d="M0 522q138-30 260 6t260-12v104H0Z" fill="#346b75" opacity=".23"/><path d="M20 555q140-23 246 7t240-5" fill="none" stroke="#fcf6e5" stroke-width="4" opacity=".23"/></svg>'''
 (assets/f'{slug}.svg').write_text(svg)

# Four editorial story covers assembled from the original landscape designs.
for slug,src in [('guide-first-steps','united-kingdom'),('guide-scholarships','australia'),('guide-documents','canada'),('guide-careers','japan')]:
 content=(assets/f'{src}.svg').read_text().replace('viewBox="0 0 520 620"','viewBox="0 80 520 455"')
 (assets/f'{slug}.svg').write_text(content)
print('Generated',len(list(assets.glob('*.svg'))),'SVG assets in',assets)
