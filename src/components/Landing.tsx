import { useEffect, useState } from 'react'
import { usePlanetStore } from '../store'
import { Sprout, Vine, FloatingLeaves } from './Botanical'

/**
 * 进入主页（Landing Page）
 * 植物系仪式入口：命名星球 → Enter → 平滑过场进入主界面
 */
export default function Landing({ visible, onExited }: { visible: boolean; onExited: () => void }) {
  const planetName = usePlanetStore((s) => s.planetName)
  const setPlanetName = usePlanetStore((s) => s.setPlanetName)
  const setEntered = usePlanetStore((s) => s.setEntered)
  const [name, setName] = useState(planetName)

  // 退出动画播完后卸载组件
  useEffect(() => {
    if (!visible) {
      const t = window.setTimeout(onExited, 850)
      return () => window.clearTimeout(t)
    }
  }, [visible, onExited])

  const enter = () => {
    const trimmed = name.trim()
    setPlanetName(trimmed || planetName)
    setEntered(true)
  }

  return (
    <div
      className={`absolute inset-0 z-40 flex items-center justify-center overflow-hidden bg-[#10192B]/68 backdrop-blur-[2px] transition-opacity duration-700 ${
        visible ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
    >
      {/* 背景装饰 */}
      <Vine />
      <Vine flip />
      <FloatingLeaves />

      {/* 中央内容 */}
      <div
        className={`relative flex max-w-xl flex-col items-center gap-5 px-6 text-center transition-all duration-700 ${
          visible ? 'translate-y-0 opacity-100' : '-translate-y-6 opacity-0'
        }`}
      >
        <div style={{ animation: 'fadeUp 0.8s ease both' }}>
          <div className="flex h-16 w-16 items-center justify-center rounded-full border border-white/25 bg-white/10 shadow-[0_0_40px_rgba(126,201,143,0.22)] backdrop-blur">
            <Sprout size={42} className="mx-auto" />
          </div>
        </div>

        <div style={{ animation: 'fadeUp 0.8s ease 0.12s both' }}>
          <p className="mb-2 text-[11px] font-semibold tracking-[0.28em] text-[#B9D9C0]">生态任务星球</p>
          <h1 className="text-4xl font-bold text-white sm:text-5xl">星球物语</h1>
          <p className="mt-2 text-xs font-medium tracking-[0.35em] text-[#A5E29B]">PLANET TALES</p>
        </div>

        <div className="flex items-center gap-3 text-[#7BC96F]" style={{ animation: 'fadeUp 0.8s ease 0.22s both' }}>
          <span className="h-px w-12 bg-gradient-to-r from-transparent to-[#7BC96F]" />
          <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
            <path d="M12 2C7 8 5 13 12 22C19 13 17 8 12 2Z" />
          </svg>
          <span className="h-px w-12 bg-gradient-to-l from-transparent to-[#7BC96F]" />
        </div>

        <div style={{ animation: 'fadeUp 0.8s ease 0.32s both' }} className="w-full max-w-72">
          <label className="mb-2 block text-xs text-white/65">给你的星球起个名字</label>
          <div className="relative">
            <span className="absolute top-1/2 left-4 -translate-y-1/2 text-[#A5E29B]">
              <Sprout size={18} />
            </span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && enter()}
              placeholder="小绿的星球"
              maxLength={12}
              className="min-h-12 w-full rounded-full border border-white/30 bg-[#F7FAF6]/12 py-3 pr-5 pl-11 text-center text-sm font-medium text-white outline-none backdrop-blur transition placeholder:text-white/40 focus:border-[#7BC96F] focus:bg-white/18"
            />
          </div>
        </div>

        <button
          onClick={enter}
          style={{ animation: 'fadeUp 0.8s ease 0.44s both' }}
          className="group relative mt-1 min-h-12 rounded-full bg-[#4C9858] px-12 py-3 text-sm font-bold text-white shadow-lg shadow-[#4C9858]/30 transition-all duration-300 hover:bg-[#40864B] hover:shadow-xl hover:shadow-[#4C9858]/40 active:scale-[0.98]"
        >
          进入我的星球
          <span className="absolute -top-1 -right-2 transition-transform duration-300 group-hover:rotate-12">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="#A5E29B">
              <path d="M12 2C7 8 5 13 12 22C19 13 17 8 12 2Z" />
            </svg>
          </span>
        </button>

        <p className="text-[11px] tracking-wider text-white/35" style={{ animation: 'fadeUp 0.8s ease 0.56s both' }}>
          完成任务，培育一颗会回应你的星球
        </p>
      </div>
    </div>
  )
}
