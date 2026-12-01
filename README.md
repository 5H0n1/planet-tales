# 星球物语 · Planet Tales

星球物语是一款 Web 3D 任务管理毕业设计。用户每完成一项现实任务，星球会长出一棵树并获得繁荣度与星球币；逾期任务会形成枯萎反馈。项目使用 React、TypeScript、React Three Fiber、Three.js、Zustand 和 Tailwind CSS。

当前本地版本：v9（2026-12-01）。

## 本地运行

要求 Node.js 20 或更新版本：

```bash
npm ci
npm run dev
```

质量检查与生产构建：

```bash
npm run lint
npm run build
npm audit
```

构建产物输出到 `dist/`。可使用 `npm run preview` 预览生产构建。

## v9 核心体验

- 默认采用“信任完成”：点击完成后立即长树、增加繁荣度并获得星球币。
- 可主动切换到“AI 挑战”，上传图片接受视觉模型审核。
- AI 图片只用于本次请求，不写入 localStorage；存档仅保留审核结果与次数。
- 任务难度在创建时锁定，奖励不会随着时间变化。
- 已完成任务保留为成长记录，不支持撤销或删除，避免重复领奖。
- 桌面端使用右侧面板；手机端使用最大高度 72dvh 的底部抽屉。
- 支持 PWA 安装和应用外壳离线缓存。
- 本地日期与近 7 天完成任务数按用户本地时区计算。

## 奖励规则

| 难度 | 星球币 | 繁荣度 |
|---|---:|---:|
| 简单 | 6 | 15 |
| 普通 | 10 | 25 |
| 困难 | 15 | 40 |
| 艰难 | 22 | 60 |
| 史诗 | 30 | 85 |

商店和仓库用于星球个性化装扮，是任务成长闭环之外的次级玩法。放置装饰仍会提供少量额外繁荣度。

## AI 挑战配置

AI 功能由 `api/verify.ts` 提供。部署时在 Vercel 环境变量中设置：

```text
MOONSHOT_API_KEY=你的服务密钥
MOONSHOT_MODEL=可选模型名
```

未配置密钥时，前端会使用本地演示结果，便于答辩。图片会发送到所配置的 AI 服务完成本次判断，因此 AI 挑战不属于离线功能。

## PWA 与存储

- Manifest：`public/manifest.webmanifest`
- Service Worker：`public/sw.js`
- 浏览器存储键：`planet-tales-v4`
- Zustand 存档版本：5

存储键保持不变，用于自动读取旧版数据；版本迁移会补充锁定难度并删除旧凭证中的 base64 图片。用户数据仅保存在当前浏览器，不提供跨设备同步。

## 演示参数

- `?skipLanding=1`：跳过入口页
- `?view=tasks|shop|warehouse|album|stats`：直达面板页
- `?panel=0`：收起任务面板
- `?theme=day` / `?theme=night`：指定昼夜模式
- `?demo=proof`：打开 AI 挑战弹窗
- `?demo=mock`：强制使用本地 AI 演示结果
- `?demo=broken`：展示破碎警告
- `?demo=allitems`：解锁全部装饰
- `?demo=maxprosperity`：繁荣度拉满
- `?demo=showcase`：满配星球展示

## 目录

```text
src/
├── engine.ts             # 任务到星球形态、统计与日期逻辑
├── store.ts              # 任务、奖励、库存、图鉴、迁移与月度数据
├── types.ts              # 数据结构与经济系统常量
├── sound.ts              # Web Audio 音效
├── hooks/useIdle.ts      # 待机检测
└── components/
    ├── PlanetScene.tsx   # 3D 星球、树木、装饰与响应式镜头
    ├── TaskPanel.tsx     # 响应式主面板与完成方式
    ├── ProofModal.tsx    # 可选 AI 挑战
    ├── StatsPanel.tsx    # 近 7 天与月度统计
    ├── Shop.tsx          # 星球商店
    ├── Warehouse.tsx     # 库存与自由放置
    ├── Album.tsx         # 繁荣度图鉴
    └── Landing.tsx       # 生态未来主义入口
```

## 已知优化项

生产构建的主 JavaScript bundle 约 1.30 MB（gzip 约 360 KB）。后续可通过动态导入拆分 3D 场景、统计页和次级面板，以降低首屏下载量。

修改前的 v8 回滚包与完整 v9 修改记录位于毕业设计根目录的 `05-版本备份` 与 `02-设计文档`。
