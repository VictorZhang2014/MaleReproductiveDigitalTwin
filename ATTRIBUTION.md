# BodyParts3D

BodyParts3D, (c) The Database Center for Life Science licensed under [CC Attribution-Share Alike 2.1 Japan](https://creativecommons.org/licenses/by-sa/2.1/jp/).

The adapted anatomical mesh data in src/atlas.ts and the bundled copy in dist/index.html are distributed under the same license. Source is the [BodyParts3D v3.0 binary STL conversion by Kevin Mattheus Moerman](https://github.com/Kevin-Mattheus-Moerman/BodyParts3D/tree/2c83c698788cff57f6317bddcf712e7acfbea7d8/assets/BodyParts3D_data/stl). Each key is the source FMA filename without its prefix or extension.

Changes include remapping coordinates to a shared centered frame, cropping the superior ureters and protruding distal urethra, smoothing selected surfaces, indexing and quantizing vertices, and illustrative coloring. No patient data were used. The translucent external envelopes, ejaculatory ducts, bulbourethral glands and magnified diagrams are procedural illustrations.

Mitsuhashi N et al. [BodyParts3D: 3D structure database for anatomical concepts](https://doi.org/10.1093/nar/gkn613). Nucleic Acids Research, 2009. [Data archive](https://doi.org/10.18908/lsdba.nbdc00837-000).

The full-body surface in src/skin.ts and its bundled copy derive from FMA7163 (skin) under the same license. The largest connected component was isolated, simplified to 107,882 triangles and quantized to 1/32 mm. The blue dashed surface is a visualization of the geometry, not a reconstruction of skin color.
