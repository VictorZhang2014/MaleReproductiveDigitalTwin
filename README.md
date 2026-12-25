# MaleReproductiveDigitalTwin · 男性生殖系统数字孪生

一个在浏览器中运行的交互式解剖教学项目。你可以从全身视角定位睾丸，逐层放大到曲细精管和单个生殖细胞，也可以沿精子输送路径观察不同位置的梗阻如何改变演示结果。

项目采用通用人体参考模型和程序绘制的组织、细胞示意图。这里的“数字孪生”指可交互的多尺度解剖模型。应用没有接入患者数据，不用于个人诊断、手术操作指导或取精成功率预测。

![男性生殖系统总览，左侧为全身定位，中间为器官模型，右侧为解剖结构列表](./Screenshots/Screenshot1.png)

## 快速运行

使用 Node.js 24 和 npm，以及支持 WebGL 2 的现代浏览器。以下命令从本 README 所在目录执行。

```bash
cd MaleReproductiveDigitalTwin
npm install
npm run dev
```

打开终端打印的地址，通常是 [http://127.0.0.1:5173/](http://127.0.0.1:5173/)。按 `Ctrl+C` 停止开发服务器。

模型和旁白随项目提供。正常运行无需数据库、独立后端或 OpenAI API 密钥。已有离线构建时，也可以直接用浏览器打开 `MaleReproductiveDigitalTwin/dist-offline/index.html`。

## 从器官到单细胞

在首页切换前面观、后面观和侧面观，通过右侧列表显示或隐藏结构。沿画面下方的放大入口依次进入以下三个层级，点击顶部路径可返回上一级。

| 1 · 睾丸纵切面 | 2 · 曲细精管横切面 | 3 · 单细胞发育 |
| --- | --- | --- |
| [![睾丸纵切面及附睾等结构](./Screenshots/Screenshot2.png)](./Screenshots/Screenshot2.png) | [![曲细精管管壁与管腔周围的细胞分布](./Screenshots/Screenshot3.png)](./Screenshots/Screenshot3.png) | [![单细胞发育阶段及播放控件](./Screenshots/Screenshot4.png)](./Screenshots/Screenshot4.png) |
| 对照睾丸小叶、睾丸网和附睾的位置。 | 从基底膜向管腔观察不同阶段的生殖细胞。 | 播放、暂停或逐阶段查看细胞形态变化。 |

## 专题演示

从顶部 **演示** 菜单进入。首次使用可先播放“精子发育演示”，再选择“梗阻性无精症”，比较同一运输阶段在不同情景下的变化。

| 入口 | 观察重点 |
| --- | --- |
| 精子发育演示 | 连续观看从器官定位到细胞发育的过程，配合字幕和步骤进度理解尺度变化。 |
| 梗阻性无精症 | 在正常通畅、单侧堵塞、双侧堵塞和双侧中断之间切换，对照精子运输、腺液汇入和模拟检查结果。 |
| 睾丸穿刺取精（TESA） | 通过分步动画观察穿刺取样的位置和过程。 |
| 显微睾丸取精（micro-TESE） | 观察组织暴露、显微视野下辨认曲细精管和取样的示意过程。 |

界面和字幕支持简体中文、繁体中文、英语、法语和德语。简繁中文共用普通话旁白。每种配音语言包含 7 条 MP3，共 28 条。浏览器会在允许本地存储时记住语言选择。

## 测试、构建与部署

以下命令均在 `MaleReproductiveDigitalTwin/` 中执行。

| 命令 | 用途 |
| --- | --- |
| `npm test` | 执行类型检查和生产构建，检查模型、音频、语言切换及模拟播放交互。 |
| `npm run build` | 生成静态站点。将整个 `dist/` 目录的内容上传到静态服务器，保留 `audio/` 下的语言子目录。 |
| `npm run build:offline` | 把脚本、样式、模型和旁白打包到 `dist-offline/index.html`，并检查内嵌资源。可单独复制此文件离线演示。 |

自动化测试通过模拟控件检查交互逻辑。发布前建议在目标浏览器中检查三维渲染、标签遮挡和旁白同步。如果在线版有画面但没有声音，先检查部署时是否遗漏了 `dist/audio/`。

### 可选：更新旁白

只有重新合成语音时才需要 FFmpeg 和 `OPENAI_API_KEY`。密钥可通过环境变量或应用目录下的本地 `.env` 提供，请勿提交或部署该文件。合成会向 OpenAI 发送旁白文本和朗读指令，可能产生费用。

- `npm run tts:zh -- generate` 生成中文发育与梗阻演示旁白，再用 `npm run tts:zh -- install` 安装。
- `npm run tts:all` 批量更新上述演示的英语、法语和德语旁白。
- `npm run tts:retrieval` 更新两种取精演示的四语旁白，并运行测试和离线构建。

## 技术栈与代码位置

下表路径相对于 [MaleReproductiveDigitalTwin](./MaleReproductiveDigitalTwin/)。

| 模块 | 技术与职责 | 主要文件 |
| --- | --- | --- |
| 界面与交互 | TypeScript 5.9.3、HTML5、CSS，管理视角、层级和播放状态 | `index.html`、`src/main.ts`、`src/style.css` |
| 三维解剖 | Three.js 0.187.0、WebGL，加载网格并处理结构选择和可见性 | `src/atlas.ts`、`src/skin.ts`、`src/model.ts`、`src/layers.ts` |
| 组织与专题动画 | Canvas、SVG 和程序化几何，绘制截面、细胞及取精场景 | `src/tubule.ts`、`src/cell.ts`、`src/development.ts`、`src/obstruction.ts`、`src/tesa.ts`、`src/microTese.ts` |
| 多语言与音频 | localStorage 保存语言偏好，HTMLAudioElement 播放由 OpenAI TTS 和 FFmpeg 制作的 MP3 | `src/i18n.ts`、`src/messages.ts`、`src/narration.ts`、`src/audio/`、`scripts/` |
| 构建与验证 | Node.js、npm、Vite 7.3.1、Node.js 断言 | `vite.config.js`、`check.mjs`、`check-flow.mjs` |

## 参考文献、数据与授权

### 三维模型与原始数据

1. Mitsuhashi N, et al. [BodyParts3D: 3D structure database for anatomical concepts](https://doi.org/10.1093/nar/gkn613). *Nucleic Acids Research*, 2009. 介绍项目所用解剖数据库。
2. The Database Center for Life Science. [BodyParts3D 数据档案](https://doi.org/10.18908/lsdba.nbdc00837-000)。器官网格采用 3.0 版男性参考模型，全身体表来自 FMA7163。
3. Kevin Mattheus Moerman. [BodyParts3D 3.0 二进制 STL 转换数据（项目采用的版本）](https://github.com/Kevin-Mattheus-Moerman/BodyParts3D/tree/2c83c698788cff57f6317bddcf712e7acfbea7d8/assets/BodyParts3D_data/stl)。项目对网格进行了坐标转换、裁切、平滑、简化和教学着色。

BodyParts3D © The Database Center for Life Science。改编网格沿用 [CC BY-SA 2.1 Japan](https://creativecommons.org/licenses/by-sa/2.1/jp/) 许可。该许可说明针对模型数据。外部包膜、射精管、尿道球腺及放大的组织和细胞为程序绘制的教学示意。具体处理方式与署名见 [ATTRIBUTION.md](./MaleReproductiveDigitalTwin/ATTRIBUTION.md)。

### 梗阻演示引用的医学资料

- European Association of Urology. [Male Infertility](https://uroweb.org/guidelines/sexual-and-reproductive-health/chapter/male-infertility)，收录于 *EAU Guidelines on Sexual and Reproductive Health*。用于延伸阅读男性不育评估及无精症分类。
- Cleveland Clinic. [Vasectomy](https://my.clevelandclinic.org/health/procedures/4423-vasectomy)。对应演示中的双侧输精管中断情景。

以上医学资料是项目界面列出的阅读来源。动画时长、细胞形态变化和模拟检查结果均为教学表达，未使用患者队列进行校准。
