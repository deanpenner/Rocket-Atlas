import json, html, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
src = root / 'src'
page = (src / 'page.html').read_text()
trust = json.loads((root / 'scripts' / 'trust.json').read_text())
trust_html = f"""<p>The lab flies the rocket in two dimensions, half a second at a time, with thrust, gravity, the curve of the Earth and air drag, the same approach as Orbital Breeze's Launch page. The first stage tips over gradually; upper stages steer to level off at 200 km just as they reach orbital speed. The lab tries twenty pitch programmes and keeps whichever carries the most. Propellant left once in low orbit becomes delta-v for going further: 2.44 km/s more for transfer orbit, 3.13 km/s for the Moon, 3.6 km/s for Mars.</p>
<p>What is simplified: constant thrust (only the centre core of a side-core rocket throttles), one exponential atmosphere, no limit on acceleration or air pressure, 1.5% of each liquid stage's propellant kept back as reserve, and solid boosters burning at their average thrust. Preset stage masses are published figures, except Electron's, which are estimates. Read the results as comparisons between designs.</p>
<p>Against published figures, with nothing tuned per rocket, the model is off by {trust['mean']:.0f}% on average:</p>
{trust['html']}"""
sources = [
 ('Comparison of orbital launch systems (payloads, heights, launch counts)', 'https://en.wikipedia.org/wiki/Comparison_of_orbital_launch_systems'),
 ('Super heavy-lift launch vehicle (liftoff thrust, flights)', 'https://en.wikipedia.org/wiki/Super_heavy-lift_launch_vehicle'),
 ('Atlas V (versions table, stage data)', 'https://en.wikipedia.org/wiki/Atlas_V'),
 ('Delta IV (versions table)', 'https://en.wikipedia.org/wiki/Delta_IV'),
 ('Vulcan Centaur', 'https://en.wikipedia.org/wiki/Vulcan_Centaur'),
 ('Graphite-Epoxy Motor (GEM 60, 63, 63XL)', 'https://en.wikipedia.org/wiki/Graphite-Epoxy_Motor'),
 ('Falcon 9', 'https://en.wikipedia.org/wiki/Falcon_9'),
 ('Falcon Heavy', 'https://en.wikipedia.org/wiki/Falcon_Heavy'),
 ('Space Launch System', 'https://en.wikipedia.org/wiki/Space_Launch_System'),
 ('Exploration Upper Stage', 'https://en.wikipedia.org/wiki/Exploration_Upper_Stage'),
 ('Saturn V', 'https://en.wikipedia.org/wiki/Saturn_V'),
 ('S-IC first stage', 'https://en.wikipedia.org/wiki/S-IC'),
 ('Space Shuttle', 'https://en.wikipedia.org/wiki/Space_Shuttle'),
 ('Rocket Lab Neutron', 'https://en.wikipedia.org/wiki/Rocket_Lab_Neutron'),
 ('H3 (rocket)', 'https://en.wikipedia.org/wiki/H3_(rocket)'),
 ('H-IIA', 'https://en.wikipedia.org/wiki/H-IIA'),
 ('Long March 3B and the Long March 3 family', 'https://en.wikipedia.org/wiki/Long_March_3B'),
 ('Long March 2F', 'https://en.wikipedia.org/wiki/Long_March_2F'),
 ('Long March 5', 'https://en.wikipedia.org/wiki/Long_March_5'),
 ('Long March 10', 'https://en.wikipedia.org/wiki/Long_March_10'),
 ('Zhuque-3', 'https://en.wikipedia.org/wiki/Zhuque-3'),
 ('LVM3', 'https://en.wikipedia.org/wiki/LVM3'),
 ('Polar Satellite Launch Vehicle', 'https://en.wikipedia.org/wiki/Polar_Satellite_Launch_Vehicle'),
 ('Ariane 6', 'https://en.wikipedia.org/wiki/Ariane_6'),
 ('Ariane 5', 'https://en.wikipedia.org/wiki/Ariane_5'),
 ('Vega C', 'https://en.wikipedia.org/wiki/Vega_C'),
 ('Soyuz-2', 'https://en.wikipedia.org/wiki/Soyuz-2'),
 ('Proton-M', 'https://en.wikipedia.org/wiki/Proton-M'),
 ('Angara A5', 'https://en.wikipedia.org/wiki/Angara_A5'),
 ('Energia', 'https://en.wikipedia.org/wiki/Energia_(rocket)'),
 ('N1', 'https://en.wikipedia.org/wiki/N1_(rocket)'),
 ('New Glenn', 'https://en.wikipedia.org/wiki/New_Glenn'),
 ('SpaceX Starship', 'https://en.wikipedia.org/wiki/SpaceX_Starship'),
 ('Electron', 'https://en.wikipedia.org/wiki/Rocket_Lab_Electron'),
 ('SpaceX: Starship specifications', 'https://new.spacex.com/vehicles/starship'),
 ('NASA: Artemis II launch, 1 April 2026', 'https://www.nasa.gov/news-release/liftoff-nasa-launches-astronauts-on-historic-artemis-moon-mission/'),
 ('ESA: first Ariane 64, 12 February 2026', 'https://www.esa.int/ESA_Multimedia/Images/2026/02/First_Ariane_6_with_four_boosters_launched'),
 ('Space.com: Vulcan Leo 1 failure, November 2026', 'https://space.com/space-exploration/launches-spacecraft/ula-lost-a-vulcan-centaur-rocket-carrying-40-amazon-satellites-10-minutes-after-launch-but-the-failure-began-just-after-liftoff'),
 ('Space.com: Starship Flight 15 and the first ship catch', 'https://www.space.com/space-exploration/launches-spacecraft/relive-starships-historic-flight-15-with-our-best-photos-from-launch-and-mechazilla-tower-catch'),
 ('Space.com: Blue Origin GS3 third stage', 'https://space.com/space-exploration/launches-spacecraft/blue-origin-announces-3rd-stage-for-its-powerful-new-glenn-rocket-and-a-new-engine'),
 ('Space.com: H3 returns to flight, June 2026', 'https://space.com/space-exploration/launches-spacecraft/japans-h3-rocket-bounces-back-from-failure-with-successful-return-to-flight-launch-carrying-6-satellites'),
 ('Spaceflight Now: Zhuque-3 lands its booster', 'https://spaceflightnow.com/2026/08/19/landspace-becomes-first-commercial-chinese-company-to-land-an-orbital-class-booster/'),
 ('Spaceflight Now: PSLV-C62 failure', 'https://spaceflightnow.com/?p=72125'),
 ('Orbital Breeze Launch page (ascent model approach)', 'https://github.com/deanpenner/orbital-breeze'),
]
src_html = '<ul style="columns:2 300px;padding-left:18px;margin:8px 0 0">' + ''.join(f'<li><a href="{html.escape(u)}">{html.escape(t)}</a></li>' for t, u in sources) + '</ul>'
out = (page.replace('{{STYLE}}', (src / 'style.css').read_text())
           .replace('{{DATA}}', (src / 'data.js').read_text())
           .replace('{{PHYSICS}}', (src / 'physics.js').read_text())
           .replace('{{APP}}', (src / 'app.js').read_text())
           .replace('{{TRUST}}', trust_html)
           .replace('{{SOURCES}}', src_html))
(root / 'index.html').write_text(out)
print('built', len(out), 'bytes')
