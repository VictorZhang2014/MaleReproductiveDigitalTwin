# Male Reproductive Digital Twin

**English** | [简体中文](./README.zh-CN.md)

Explore male reproductive anatomy in a browser, from the position of the testes in the body to the development of a single germ cell. Follow the path sperm take through the reproductive tract, then compare how different obstructions affect transport in four simulated scenarios.

![Anatomy overview with a full-body reference, a labeled 3D model and a panel for toggling structures](./Screenshots/Screenshot1.png)

**Educational scope.** The digital twin combines a reference anatomy model with illustrations of tissues and cells generated in code. It uses no patient data. It is intended for teaching and cannot guide surgery, diagnose an individual or predict sperm retrieval success.

## Quick start

Use Node.js 24, npm and a modern browser with WebGL 2 support. Run these commands from the repository root.

```bash
npm install
npm run dev
```

Open the URL printed in the terminal, usually [http://127.0.0.1:5173/](http://127.0.0.1:5173/). Press `Ctrl+C` to stop the server.

The repository includes the models and recorded narration. You can run the app without a database, a separate backend or an OpenAI API key. If you already have an offline build, open `dist-offline/index.html` directly in your browser.

## From organs to a single cell

On the home screen, switch between front, back and side views. Use the anatomy panel on the right to show or hide individual structures. The zoom button below the model takes you through three more levels. Use the breadcrumb trail at the top to return to an earlier view.

| 1 · Testis in longitudinal section | 2 · Seminiferous tubule in cross section | 3 · Single-cell development |
| --- | --- | --- |
| [![Testis and epididymis](./Screenshots/Screenshot2.png)](./Screenshots/Screenshot2.png) | [![Cells lining a seminiferous tubule](./Screenshots/Screenshot3.png)](./Screenshots/Screenshot3.png) | [![Cell development and playback controls](./Screenshots/Screenshot4.png)](./Screenshots/Screenshot4.png) |
| Locate the testicular lobules, rete testis and epididymis. | Trace the different stages of germ cell development from the basement membrane toward the lumen. | Play, pause or step through changes in cell shape. |

## Guided demonstrations

Open **Demos** in the top navigation. Start with **Sperm development**, then open **Obstructive azoospermia** to compare the same stage of transport across scenarios.

| Demo | What to look for |
| --- | --- |
| Sperm development | Follow the transition from whole organs to developing cells with captions and a progress indicator. |
| Obstructive azoospermia | Compare normal transport, unilateral blockage, bilateral blockage and bilateral interruption. Watch how sperm and glandular fluids move and compare the simulated test results. |
| Testicular sperm aspiration (TESA) | See where the needle enters the illustrated testis and how the sample is collected. |
| Microsurgical sperm retrieval (micro-TESE) | Follow the illustrated sequence from tissue exposure to the identification and sampling of seminiferous tubules under magnification. |

The interface and captions support English, French, German, Simplified Chinese and Traditional Chinese. Both Chinese options use the same Mandarin narration. The project includes seven MP3 tracks per spoken language, 28 in total. The browser remembers your language choice when local storage is available.

## Testing, builds and deployment

Run each command from the repository root.

| Command | Result |
| --- | --- |
| `npm test` | Type-checks the code, builds the site and verifies models, audio, language switching and simulated playback controls. |
| `npm run build` | Creates a static site. Deploy the entire contents of `dist/`, preserving the language folders under `audio/`. |
| `npm run build:offline` | Embeds scripts, styles, models and narration in `dist-offline/index.html` and checks the embedded assets. Copy this single file to present offline. |

The tests simulate user interactions. Before publishing, check 3D rendering, label placement and narration timing in your target browser. If the deployed site displays correctly but has no sound, check that the deployment includes `dist/audio/`.

### Optional narration updates

Regenerating narration requires FFmpeg and an `OPENAI_API_KEY` environment variable. You can also set the key in a local `.env` file at the repository root. Keep that file out of Git and deployment packages. Synthesis sends narration text and delivery instructions to OpenAI and may incur charges.

- Run `npm run tts:zh -- generate` and then `npm run tts:zh -- install` to generate and install Mandarin tracks for the development and obstruction demos.
- Run `npm run tts:all` to update the English, French and German tracks for those demos.
- Run `npm run tts:retrieval` to update both retrieval demos in all four spoken languages, run the tests and build the offline version.

## Technology and source files

All paths are relative to the repository root.

| Area | Implementation | Main files |
| --- | --- | --- |
| Interface | TypeScript 5.9.3, HTML5 and CSS manage view selection, zoom levels and playback. | `index.html`, `src/main.ts`, `src/style.css` |
| 3D anatomy | Three.js 0.187.0 and WebGL render anatomical meshes and support selection and visibility controls. | `src/atlas.ts`, `src/skin.ts`, `src/model.ts`, `src/layers.ts` |
| Illustrations and animation | Canvas, SVG and procedural geometry depict tissue sections, cells and retrieval scenes. | `src/tubule.ts`, `src/cell.ts`, `src/development.ts`, `src/obstruction.ts`, `src/tesa.ts`, `src/microTese.ts` |
| Languages and audio | localStorage saves language preferences. HTMLAudioElement plays MP3 tracks produced with OpenAI TTS and FFmpeg. | `src/i18n.ts`, `src/messages.ts`, `src/narration.ts`, `src/audio/`, `scripts/` |
| Build and verification | Node.js, npm, Vite 7.3.1 and Node.js assertions | `vite.config.js`, `check.mjs`, `check-flow.mjs` |

## References, data and licensing

### Anatomical models and source data

1. Mitsuhashi N, et al. [BodyParts3D: 3D structure database for anatomical concepts](https://doi.org/10.1093/nar/gkn613). *Nucleic Acids Research*, 2009. Describes the anatomical database used in this project.
2. The Database Center for Life Science. [BodyParts3D data archive](https://doi.org/10.18908/lsdba.nbdc00837-000). Organ meshes come from the version 3.0 male reference model. The full-body surface comes from FMA7163.
3. Kevin Mattheus Moerman. [BodyParts3D 3.0 binary STL conversion](https://github.com/Kevin-Mattheus-Moerman/BodyParts3D/tree/2c83c698788cff57f6317bddcf712e7acfbea7d8/assets/BodyParts3D_data/stl). The project adapts these meshes through coordinate transformations, cropping, smoothing, simplification and illustrative coloring.

BodyParts3D © The Database Center for Life Science. The adapted meshes retain the [CC BY-SA 2.1 Japan](https://creativecommons.org/licenses/by-sa/2.1/jp/) license. This license applies to the model data. The app generates the external coverings, ejaculatory ducts, bulbourethral glands and magnified tissue and cell illustrations in code. See [ATTRIBUTION.md](./ATTRIBUTION.md) for credits and details of the adaptations.

### Medical references linked in the obstruction demo

- European Association of Urology. [Male Infertility](https://uroweb.org/guidelines/sexual-and-reproductive-health/chapter/male-infertility), in *EAU Guidelines on Sexual and Reproductive Health*. Background on male infertility evaluation and the classification of azoospermia.
- Cleveland Clinic. [Vasectomy](https://my.clevelandclinic.org/health/procedures/4423-vasectomy). Background for the bilateral interruption scenario.

Animation timing, changes in cell shape and simulated test results are teaching illustrations. They have not been calibrated against a patient cohort.
