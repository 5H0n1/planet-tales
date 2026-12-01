import { useEffect, useState } from 'react'
import PlanetScene from './components/PlanetScene'
import TaskPanel from './components/TaskPanel'
import Landing from './components/Landing'
import { useIdle } from './hooks/useIdle'
import { usePlanetStore } from './store'
import { isOverdue } from './types'

export default function App() {
  const entered = usePlanetStore((s) => s.entered)
  const panelOpen = usePlanetStore((s) => s.panelOpen)
  const setPanelOpen = usePlanetStore((s) => s.setPanelOpen)
  const pendingCount = usePlanetStore((s) => s.tasks.filter((t) => t.status !== 'done').length)
  const placingItemId = usePlanetStore((s) => s.placingItemId)
  const broken = usePlanetStore((s) => s.prosperity <= 0 && s.tasks.some((t) => isOverdue(t)))
  const [landingGone, setLandingGone] = useState(false)
  const idle = useIdle(30000)
  const idleNow = idle && entered // 主页阶段不进入待机
  const uiHidden = idleNow || !entered
  const showPanel = entered && !idleNow && panelOpen
  const showTab = entered && !idleNow && !panelOpen

  // 周期性结算逾期惩罚（捕获"刚刚逾期"的瞬间，每月每件任务只扣一次）
  useEffect(() => {
    const t = window.setInterval(() => usePlanetStore.getState().penalizeOverdue(), 30000)
    return () => window.clearInterval(t)
  }, [])

  return (
    <div className="relative h-[100dvh] min-h-[100dvh] w-screen overflow-hidden bg-[#111A2B]">
      <div className="absolute inset-0">
        <PlanetScene idle={idleNow} broken={entered && broken} />
      </div>

      {!landingGone && <Landing visible={!entered} onExited={() => setLandingGone(true)} />}

      {/* 破碎警告：红色脉冲视效边缘 */}
      <div
        className={`pointer-events-none absolute inset-0 z-20 transition-opacity duration-1000 ${
          entered && broken ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ boxShadow: 'inset 0 0 120px 30px rgba(226, 90, 90, 0.45)', animation: entered && broken ? 'glowPulse 2s ease-in-out infinite' : undefined }}
      />

      {/* 任务面板：收起 / 待机 / 主页时平滑淡出 */}
      <div
        aria-hidden={!showPanel}
        className={`absolute inset-x-0 bottom-0 z-10 flex items-end transition-all duration-500 sm:inset-y-0 sm:right-0 sm:left-auto sm:bottom-auto sm:items-center sm:p-4 ${
          showPanel
            ? 'translate-y-0 opacity-100 sm:translate-x-0'
            : 'pointer-events-none translate-y-8 opacity-0 sm:translate-x-8 sm:translate-y-0'
        }`}
      >
        <TaskPanel />
      </div>

      {/* 收起后的入口：移动端为底部按钮，桌面端为右侧标签 */}
      <div
        className={`absolute right-1/2 bottom-[max(1rem,env(safe-area-inset-bottom))] z-10 translate-x-1/2 transition-all duration-500 sm:top-1/2 sm:right-0 sm:bottom-auto sm:translate-x-0 sm:-translate-y-1/2 ${
          showTab ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0 sm:translate-x-4 sm:translate-y-0'
        }`}
      >
        <button
          onClick={() => setPanelOpen(true)}
          aria-label="展开任务面板"
          className="pointer-events-auto flex min-h-12 items-center gap-2 rounded-full border border-white/45 bg-[#F7FAF6]/90 px-5 py-2 text-[#243229] shadow-xl backdrop-blur-xl transition hover:bg-white sm:min-h-0 sm:flex-col sm:rounded-l-xl sm:rounded-r-none sm:border-r-0 sm:px-2.5 sm:py-4"
        >
          <span className="text-sm">🌿</span>
          <span className="text-xs font-semibold sm:text-[11px] sm:[writing-mode:vertical-rl]">
            任务清单
          </span>
          {pendingCount > 0 && (
            <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#E8975A] px-1 text-[10px] font-bold text-white">
              {pendingCount}
            </span>
          )}
        </button>
      </div>

      {/* 破碎警告横幅 */}
      <div
        className={`pointer-events-none absolute top-5 left-1/2 z-30 -translate-x-1/2 transition-all duration-1000 ${
          entered && broken ? 'translate-y-0 opacity-100' : '-translate-y-4 opacity-0'
        }`}
      >
        <div
          className="rounded-full bg-[#E26D6D]/90 px-5 py-2 text-xs font-bold whitespace-nowrap text-white shadow-lg backdrop-blur"
          style={{ animation: 'glowPulse 2s ease-in-out infinite' }}
        >
          ⚠️ 星球濒临破碎 —— 有任务逾期未完成，繁荣度已归零
        </div>
      </div>

      {/* 操作提示 ↔ 放置提示 ↔ 待机提示，交叉淡入淡出 */}
      <div
        className={`pointer-events-none absolute left-1/2 z-10 -translate-x-1/2 rounded-full bg-black/35 px-4 py-1.5 text-[11px] whitespace-nowrap backdrop-blur transition-all duration-1000 sm:bottom-4 sm:left-4 sm:translate-x-0 ${
          uiHidden || placingItemId ? 'opacity-0' : 'text-white/70 opacity-100'
        } ${showPanel ? 'bottom-[calc(72dvh+0.75rem)]' : 'bottom-20'}`}
      >
        拖拽旋转 · 双指缩放 · 点击树木查看任务
      </div>
      <div
        className={`pointer-events-none absolute left-1/2 z-10 -translate-x-1/2 rounded-full bg-[#4C9858]/90 px-4 py-1.5 text-[11px] font-semibold whitespace-nowrap text-white backdrop-blur transition-all duration-500 sm:bottom-4 sm:left-4 sm:translate-x-0 ${
          placingItemId && !uiHidden ? 'opacity-100' : 'opacity-0'
        } ${showPanel ? 'bottom-[calc(72dvh+0.75rem)]' : 'bottom-20'}`}
      >
        移动选择落点 · 点击放置 · Esc / 点空白取消
      </div>
      <div
        className={`pointer-events-none absolute bottom-20 left-1/2 z-10 -translate-x-1/2 rounded-full bg-black/35 px-4 py-1.5 text-[11px] whitespace-nowrap backdrop-blur transition-all duration-1000 sm:bottom-4 sm:left-4 sm:translate-x-0 ${
          idleNow ? 'text-white/60 opacity-100' : 'opacity-0'
        }`}
      >
        待机中 · 触碰屏幕回到星球
      </div>
    </div>
  )
}
