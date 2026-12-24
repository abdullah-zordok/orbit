# ORBIT assets

The 3D views use the Solar System Scope maps listed below. Stars, interface icons, and the drawn planets in the 2D labs and fallbacks are original procedural artwork in art.ts, main.ts and style.css. Drawn Earth uses a local Natural Earth land mask. Clouds, terrain colors and lighting are illustrative. Ambient audio uses local Web Audio oscillators. No recordings, agency logos or endorsement.

## Planet textures · CC BY 4.0

[Solar System Scope textures](https://www.solarsystemscope.com/textures/) by INOVE, licensed under [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/). Based on NASA elevation and imagery data. Downloaded 2026-12-24 as the 2K files `2k_sun`, `2k_mercury`, `2k_venus_atmosphere`, `2k_earth_daymap`, `2k_earth_nightmap`, `2k_earth_clouds`, `2k_mars`, `2k_jupiter`, `2k_saturn`, `2k_saturn_ring_alpha`, `2k_uranus` and `2k_neptune`.

Changes made: converted to WebP in `textures/`; Venus, Uranus and Neptune reduced to 1024 px and the clouds to 1536 px in grayscale; a 512 px copy (`-s`) of each body for the small views; the ring reduced to one row of pixels. Shaders adjust brightness and add night lights, clouds, the atmosphere rim and shadows. The license requires this credit to stay in the project and on the Sources page.

Ring radii (1.18 to 2.34 Saturn radii across the image) were fitted to the B ring, Cassini division and A ring edges. Polar flattening is 0.935 for Jupiter and 0.902 for Saturn.

- Space Grotesk Variable by The Space Grotesk Project Authors (2020), https://github.com/floriankarsten/space-grotesk via Fontsource. SIL OFL 1.1.
- Noto Sans Arabic Variable by The Noto Project Authors (2022), https://github.com/notofonts/arabic via Fontsource. SIL OFL 1.1.
- Three.js by three.js authors, https://github.com/mrdoob/three.js, MIT. Notices in public/licenses ship with dist.

Numeric data checked 2026-12-12. Planet mean radii and sidereal rotation from https://ssd.jpl.nasa.gov/planets/phys_par.html . Rounded distances, orbital periods and axial tilts from https://nssdc.gsfc.nasa.gov/planetary/factsheet/ . Sun radius, tilt and rotation (609.12 hours divided by 24) from https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html . Diameter = 2 × volumetric mean radius.


## Gravity and map thumbnails

The gravity lab uses the equatorial gravity column in [JPL Planetary Physical Parameters](https://ssd.jpl.nasa.gov/planets/phys_par.html) for Mercury, Venus, Earth and Mars (3.70, 8.87, 9.80 and 3.71 m/s² respectively). These are local constants. The vertical jump is a simulation with constant acceleration, no atmosphere, rotation or bounce.

`public/orbit-map-v2.webp` is a sheet rendered from the app's own 3D planets, so it carries the Solar System Scope credit above. The Sun is 460 px square, the eight planets are 268 px square, four per row, and the last column holds Saturn without rings for size comparisons. The app draws the original procedural artwork if the sheet is unavailable.

## Earth land mask

Made with Natural Earth. 1:110m physical land polygons by Tom Patterson, Nathaniel Vaughn Kelso and contributors. Public domain under https://www.naturalearthdata.com/about/terms-of-use/ . Source downloaded 2026-12-12 from https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_land.geojson and kept as qa/land.geojson. land.ts contains the polygon rings projected to an equirectangular path at 10 units per degree, rounded to integers. The application rasterizes the path into the mask locally. No map tiles, satellite imagery or API calls.

## Natural satellites · checked 2026-12-12

All five surface portraits are original artistic renderings. lunar-art.ts generates noise, grooves, fractures and craters with seeded Canvas drawing and side lighting. The projected orbit paths and host images are also drawn locally. No third-party moon photographs, satellite imagery or logos are included. The numbers below are model inputs, not observations of current positions.

- Mean radii in km from NASA/JPL [Planetary Satellite Physical Parameters](https://ssd.jpl.nasa.gov/sats/phys_par/) for bodies 301 and 501–504. Mean diameter is twice the radius.
- Orbital semi-major axes in km and the Moon's period in days from NASA/JPL [Planetary Satellite Mean Elements](https://ssd.jpl.nasa.gov/sats/elem/). Each semi-major axis is used as a constant radius in the circular model.
- For the four Galilean satellite periods the model uses the orbital table in the NASA [Jovian Satellite Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/joviansatfact.html), not the fitted JPL mean-element periods.

| Body | Mean radius km | Semi-major axis km | Period days |
|---|---:|---:|---:|
| Moon | 1737.4 | 384400 | 27.322 |
| Io | 1821.49 | 421800 | 1.769138 |
| Europa | 1560.8 | 671100 | 3.551181 |
| Ganymede | 2631.2 | 1070400 | 7.154553 |
| Callisto | 2410.3 | 1882700 | 16.689017 |

Surface references for the artistic treatment are NASA Science's [Io](https://science.nasa.gov/jupiter/moons/io/), [Europa](https://science.nasa.gov/jupiter/moons/europa/), [Ganymede](https://science.nasa.gov/jupiter/moons/ganymede/), [Callisto](https://science.nasa.gov/jupiter/moons/callisto/) and [Moon](https://science.nasa.gov/moon/) pages. No agency endorsement is implied.

## Moon phase lab · checked 2026-12-12

- [US Naval Observatory, Phases of the Moon](https://aa.usno.navy.mil/faq/moon_phases) for phase order, visible illumination and the mean synodic cycle.
- [NASA, Daily Moon Guide](https://science.nasa.gov/moon/daily-moon-guide/) for the approximate 29.5-day cycle, age since new moon, visible fraction and hemispheric viewing context. No live feed or image was used.
- Original local SVG geometry and Canvas compositing in phases.ts reuse the existing Sun and Earth artwork and an unshaded lunar-art.ts texture with additional procedural patches. The simplified projected terminator is a half ellipse with horizontal radius R × |cos(θ)|. The illuminated fraction is (1 − cos(θ)) / 2 with θ measured from new moon over one uniform circular cycle. The southern view rotates the northern illustration by 180°. This does not simulate observer latitude, libration, eclipse shadows or actual observing conditions.

## Eclipse lab · checked 2026-12-12

[NASA Science, Eclipses and the Moon](https://science.nasa.gov/moon/eclipses/) describes the approximately 5° tilt relative to Earth's orbital plane, the new/full moon alignments, the umbra and penumbra and why eclipses do not occur every month. [NASA, Eclipse glossary](https://eclipse.gsfc.nasa.gov/SEhelp/SEglossary.html) provides terminology for orbital nodes and shadows.

The local artwork in eclipse.ts reuses art.ts and lunar-art.ts. Both SVG projections use one circular orbit transformed about the line of nodes in eclipse-model.ts. The diagram magnifies vertical offsets by 5.3 and uses arbitrary diagram radii of 172, 27 and 13 for the lunar orbit, Earth and Moon. Shadow bands taper or expand by 0.056 diagram units per unit along the light axis. These are illustration parameters chosen for readability, not measured angular or linear dimensions. A contact is reported when the projected separation perpendicular to the light axis intersects the relevant schematic shadow band in 3D. No geolocation, real ephemeris, apparent diameter variation, eclipse dates or visibility predictions are calculated. No external art or live data is loaded.

## ORBIT identity and light travel · 2026-12-12

The project owner supplied public/brand/mark.svg for light surfaces, inverse.svg for dark surfaces, and favicon.svg for the browser. The files are used unmodified. No separate permission for third-party redistribution is implied. The website uses inverse.svg with an empty alt attribute next to the readable ORBIT name. The light mark appears in the QA size sample only.

The signal illustration uses local art.ts planets and original CSS line work. [NIST CODATA, speed of light in vacuum](https://physics.nist.gov/cuu/Constants/Value/c.html) gives exactly 299792458 m/s. light-time.ts converts to km/s and uses the same circular-model radii and angles as domain.ts, before any screen projection or illustrative radial compression. Coordinates are held constant during both legs. This educational model ignores relative motion, occlusion, hardware latency and propagation through matter.


## Seasons and daylight

Original SVG orbit, projected terrestrial disk and daylight plot. The globe uses an orthographic projection of the existing local Earth texture in art.ts with the same Natural Earth coastline credits above. The icon, type and star field remain local. Cities are approximate example latitudes only, with no geolocation service.

[NASA Space Place — What Causes the Seasons?](https://spaceplace.nasa.gov/seasons/en/) explains axial orientation. We round Earth's obliquity to 23.44° and assume uniform ecliptic longitude L from the March equinox. Declination is asin(sin(tilt) sin(L)). We use the zenith relation in [NOAA GML — General Solar Position Calculations](https://gml.noaa.gov/grad/solcalc/solareqns.PDF) with a geometric 90° zenith instead of the observed 90.833° correction. Hours = 24 acos(−tan(latitude) tan(declination)) / π, clamped at polar day/night. At an exact pole on an equinox, the solar center stays on the ideal horizon and duration is left undefined. No civil time, terrain, atmosphere or apparent disk correction.

## Mars retrograde

[NASA Science — Mars in the Loop](https://science.nasa.gov/image-article/apod-2025-may-30-mars-in-the-loop/) explains why faster Earth passing Mars reverses its apparent direction. No photograph or observed track was used. The planar circular approximation uses the existing domain.ts orbit radii and periods (149.6 and 228 million km, 365.2 and 687 days). We set the common orbital longitude to zero at alignment. SVG paths and fixed seeded stars are original. The round bodies reuse local art.ts textures.

For angular rates e and m in radians per day, with r the Earth-to-Mars orbital radius ratio, the sightline in units of the outer radius is z(t) = exp(i m t) − r exp(i e t). Direction comes from the sign of m + r²e − r(m + e)cos((e − m)t). Its two zeros within the displayed interval locate the stationary points. The signed angular offset from alignment stays well within ±180° in this window. East appears to the left. The trace is one-dimensional with no latitude loop. No ephemeris, live data or observing predictions.

## Mean solar day

The signed rotations and orbital periods come from the existing domain.ts data. See [JPL planetary physical parameters](https://ssd.jpl.nasa.gov/planets/phys_par.html), [NASA Mercury](https://science.nasa.gov/mercury/facts/) and [NASA Venus](https://science.nasa.gov/venus/venus-facts/). With spin period R (negative for Venus) and orbital period P in Earth days, the sidereal duration is |R| and the mean solar duration is 1 / |1/R − 1/P|. Exactly equal prograde rates leave no distinct next solar noon. Views share time t. The meridian advances t/R turns in the star frame and t(1/R − 1/P) turns in the solar frame. Solar noon and reference-star alignment coincide at t = 0.

Both clocks assume circular motion, constant spin, no obliquity and an ideal equatorial observer. The views use a simplified overhead geometry and artistic textures. Circular disks are projected locally from art.ts. The stars are seeded points. The Sun uses the existing procedural sprite. No observation dates, live services or downloaded imagery.

## Conjunction · apparent separation

[NASA Science — The Solar System, observing planets](https://science.nasa.gov/learn/basics-of-space-flight/chapter1-2/) describes apparent close approaches. This demonstration uses original SVG graphics and a seeded decorative star field, with local sprites from art.ts. No sky catalog, ephemeris, map tile or external image is loaded.

The position of each object uses domain.ts radii and angle(i,t) with the same invented initial phases as the system. Subtract Earth's Cartesian position before measuring the absolute shortest difference between the two bearings. The physical distance is computed from the original positions. The map preserves directions while compressing radial distances to avoid marker collision. The sky strip shows magnitude only, framed around the pair with a labeled angular field. A stays on the left and B on the right, independent of azimuth. Angular minima are numerical estimates over the closed interval [0,730] Earth days, using 0.25-day samples and refinement of each local minimum. The earliest tie is chosen. All orbits are coplanar. True sky latitude, light-time delays, occultation, atmospheric refraction, horizon and glare are omitted.

## Solar disk and relative irradiance

Numerical inputs are exclusively the local domain.ts solar radius (half the stored diameter) and the mean planet–Sun distances. We compute the full angle of a spherical disk via two tangent rays, θ = 2 asin(R/d), then convert to degrees. Irradiance relative to Earth's orbit is (dEarth/d)². This is an ideal power-per-area ratio normal to the rays, assuming constant luminosity. Zero distance and positions on or inside the sphere are rejected. The 0.001× to 10× logarithmic axis spans all eight ratios.

Geometry reference: [University of Delaware — Fundamentals of Astrophysics, figure 2.2](https://www.bartol.udel.edu/~owocki/phys133/FoA/FoA-latex-EngC-v1/FoA-EngC.pdf#page=20). Radiation principle: [NASA SORCE algorithm basis, inverse square law](https://docserver.gesdisc.eosdis.nasa.gov/public/project/ATBD/ATBD-SOR-01.pdf#page=53). No external numerical data or images were imported. Both canvases reuse the same local procedural Sun sprite from art.ts. Texture, tint and contrast are illustrative, not a visualization of observed radiance or atmosphere.

## عبور الكواكب

- يشرح [NASA · What's a transit?](https://science.nasa.gov/exoplanets/whats-a-transit/) انخفاض الضوء المرصود عند عبور كوكب أمام نجمه. تعتمد الحسابات على أقطار domain.ts المحلية فقط.
- [MathWorld · Circle-Circle Intersection](https://mathworld.wolfram.com/Circle-CircleIntersection.html) مرجع هندسي لمساحة تقاطع قرصين. يجمع transit-model.ts مساحتي القطعتين الدائريتين ويعالج الاحتواء والتماس منفصلين.
- رُسمت المسارات والمنحنيات محليًا بصيغة SVG مع خامة الشمس المولّدة من art.ts. لا صور رصد أو بيانات حية.
