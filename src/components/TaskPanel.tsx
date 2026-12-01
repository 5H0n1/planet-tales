import { useState } from 'react'
import { usePlanetStore } from '../store'
import {
  STAGE_NAMES,
  stageOfProsperity,
  isOverdue,
  prosperityPercent,
  URGENCY_LEVELS,
  DIFF_NAMES,
  COINS_BY_DIFFICULTY,
  PROSPERITY_BY_DIFFICULTY,
} from '../types'
import type { Task, Urgency } from '../types'
import { playComplete, playSeed } from '../sound'
import StatsPanel from './StatsPanel'
import Warehouse from './Warehouse'
import Shop from './Shop'
import Album from './Album'
import ProofModal from './ProofModal'

function TaskRow({ task, onComplete }: { task: Task; onComplete: (id: string) => void }) {
  const removeTask = usePlanetStore((s) => s.removeTask)
  const done = task.status === 'done'
  const overdue = isOverdue(task)
  const urgency = URGENCY_LEVELS[task.urgency]
  const diff = task.difficulty
  const coins = COINS_BY_DIFFICULTY[diff - 1]
  const growth = PROSPERITY_BY_DIFFICULTY[diff - 1]
  const urgencyColor = ['text-[#758078]', 'text-[#C77942]', 'text-[#C85252]'][task.urgency]

  return (
    <li className="group flex items-start gap-2.5 rounded-lg border border-[#DDE6DF] bg-white/85 px-3 py-2.5 transition hover:border-[#B7CDBB] hover:bg-white">
      <button
        onClick={() => !done && onComplete(task.id)}
        disabled={done}
        aria-label={done ? '任务已完成' : '完成任务'}
        title={done ? '已完成的任务会保留为成长记录' : '完成任务'}
        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 text-sm transition ${
          done
            ? 'cursor-default border-[#5EAD68] bg-[#5EAD68] text-white'
            : 'border-[#B9C8BD] bg-white text-transparent hover:border-[#5EAD68] hover:text-[#5EAD68]'
        }`}
      >
        ✓
      </button>
      <div className="min-w-0 flex-1 pt-0.5">
        <p className={`text-sm font-semibold text-[#243229] ${done ? 'line-through opacity-55' : ''}`}>
          <span className={`mr-1 ${urgencyColor}`} title={`紧急程度：${urgency.label}`}>
            {urgency.emoji}
          </span>
          {task.title}
        </p>
        <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#758078]">
          {task.dueDate && <span>截止 {task.dueDate.slice(5)}</span>}
          <span className="font-semibold text-[#A66835]" title={`创建时锁定为${DIFF_NAMES[diff - 1]}难度`}>
            {'★'.repeat(diff)}{'☆'.repeat(5 - diff)}
          </span>
          <span className="font-semibold text-[#4C8D57]">+{growth} 繁荣</span>
          <span className="font-semibold text-[#9A751E]">+{coins} 币</span>
          {overdue && <span className="font-semibold text-[#B34B4B]">已逾期</span>}
        </p>
        {done && task.honestCompleted && (
          <p className="mt-1 text-[10px] text-[#A66835]">诚实声明完成，已按半额结算</p>
        )}
        {done && task.proof?.status === 'passed' && task.proof.reason && (
          <p className="mt-1 text-[10px] text-[#4C8D57]">AI 挑战通过：{task.proof.reason}</p>
        )}
      </div>
      {!done && (
        <button
          onClick={() => removeTask(task.id)}
          aria-label="删除待办任务"
          title="删除待办任务"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#A7B1AA] transition hover:bg-[#FBEAEA] hover:text-[#C85252]"
        >
          ×
        </button>
      )}
    </li>
  )
}

export default function TaskPanel() {
  const tasks = usePlanetStore((s) => s.tasks)
  const planetName = usePlanetStore((s) => s.planetName)
  const soundOn = usePlanetStore((s) => s.soundOn)
  const theme = usePlanetStore((s) => s.theme)
  const prosperity = usePlanetStore((s) => s.prosperity)
  const coins = usePlanetStore((s) => s.coins)
  const monthKey = usePlanetStore((s) => s.monthKey)
  const verificationMode = usePlanetStore((s) => s.verificationMode)
  const broken = usePlanetStore(
    (s) => s.prosperity <= 0 && s.tasks.some((t) => isOverdue(t)),
  )
  const addTask = usePlanetStore((s) => s.addTask)
  const completeTask = usePlanetStore((s) => s.completeTask)
  const setSoundOn = usePlanetStore((s) => s.setSoundOn)
  const setTheme = usePlanetStore((s) => s.setTheme)
  const setVerificationMode = usePlanetStore((s) => s.setVerificationMode)
  const setPanelOpen = usePlanetStore((s) => s.setPanelOpen)
  const [title, setTitle] = useState('')
  const [due, setDue] = useState('')
  const [urgency, setUrgency] = useState<Urgency>(0)
  const [view, setView] = useState<'tasks' | 'shop' | 'warehouse' | 'album' | 'stats'>(() => {
    const v = new URLSearchParams(window.location.search).get('view')
    return v === 'stats' || v === 'warehouse' || v === 'shop' || v === 'album' ? v : 'tasks'
  })

  const stage = stageOfProsperity(prosperity)
  const pending = tasks.filter((t) => t.status !== 'done')
  const monthLabel = `${Number(monthKey.slice(0, 4))}年${Number(monthKey.slice(5))}月`

  const submit = () => {
    const trimmed = title.trim()
    if (!trimmed) return
    if (soundOn) playSeed()
    addTask(trimmed, due || null, urgency)
    setTitle('')
    setDue('')
    setUrgency(0)
  }

  const [proofTaskId, setProofTaskId] = useState<string | null>(() => {
    if (new URLSearchParams(window.location.search).get('demo') === 'proof') {
      return tasks.find((t) => t.status !== 'done')?.id ?? null
    }
    return null
  })
  const proofTask = proofTaskId ? tasks.find((t) => t.id === proofTaskId) : undefined

  const handleComplete = (id: string) => {
    if (verificationMode === 'ai') {
      setProofTaskId(id)
      return
    }
    completeTask(id)
    if (soundOn) playComplete()
  }

  return (
    <aside className="pointer-events-auto relative flex max-h-[72dvh] w-full flex-col gap-3 overflow-hidden rounded-t-2xl border border-[#D7E2D9] bg-[#F7FAF6]/94 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-2xl backdrop-blur-xl sm:max-h-[calc(100dvh-2rem)] sm:w-80 sm:max-w-[calc(100vw-2.5rem)] sm:rounded-2xl sm:p-4">
      {proofTask && <ProofModal task={proofTask} onClose={() => setProofTaskId(null)} />}
      <header>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-[11px] font-semibold text-[#758078]">
              {monthLabel} · {planetName}
            </p>
            <h1 className="mt-0.5 text-lg font-bold text-[#243229]">
              繁荣度 {prosperityPercent(prosperity)}%
              <span className="ml-2 text-sm font-semibold text-[#9A751E]">🪙 {coins}</span>
            </h1>
          </div>
          <div className="flex shrink-0 gap-1">
            <button
              onClick={() => setPanelOpen(false)}
              aria-label="收起面板"
              title="收起面板"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#758078] shadow-sm transition hover:text-[#243229]"
            >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 9l6 6 6-6" className="sm:hidden" />
                <path d="M9 6l6 6-6 6" className="hidden sm:block" />
              </svg>
            </button>
            <button
              onClick={() => setSoundOn(!soundOn)}
              aria-label={soundOn ? '关闭音效' : '打开音效'}
              title={soundOn ? '关闭音效' : '打开音效'}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-sm shadow-sm transition hover:bg-[#EEF5EF]"
            >
              {soundOn ? '🔊' : '🔇'}
            </button>
            <button
              onClick={() => setTheme(theme === 'night' ? 'day' : 'night')}
              aria-label={theme === 'night' ? '切换到白天' : '切换到夜晚'}
              title={theme === 'night' ? '切换到白天' : '切换到夜晚'}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-sm shadow-sm transition hover:bg-[#EEF5EF]"
            >
              {theme === 'night' ? '🌙' : '☀️'}
            </button>
          </div>
        </div>
        <div className="mt-2 flex items-center gap-2">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#E3EBE4]">
            <div
              className="h-full rounded-full bg-[#5EAD68] transition-all duration-700"
              style={{ width: `${Math.min(100, prosperity / 10)}%` }}
            />
          </div>
          <span className="text-xs font-semibold text-[#243229]">{STAGE_NAMES[stage - 1]}</span>
        </div>
        {broken && (
          <p className="mt-2 rounded-lg bg-[#FBEAEA] px-2.5 py-1.5 text-[11px] font-semibold text-[#B34B4B]">
            星球濒临破碎，完成逾期任务可让它复苏
          </p>
        )}
      </header>

      <nav className="grid min-h-10 grid-cols-5 rounded-lg bg-[#E8EFE9] p-1 text-xs font-semibold">
        {(
          [
            ['tasks', '任务'],
            ['shop', '商店'],
            ['warehouse', '仓库'],
            ['album', '图鉴'],
            ['stats', '报告'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setView(key)}
            className={`rounded-md px-1 py-2 transition ${
              view === key ? 'bg-white text-[#243229] shadow-sm' : 'text-[#758078] hover:text-[#243229]'
            }`}
          >
            {label}
          </button>
        ))}
      </nav>

      {view === 'tasks' && (
        <div className="flex min-h-0 flex-col gap-2.5">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submit()}
            placeholder="写下一件要做的事…"
            className="min-h-11 w-full rounded-lg border border-[#CFDCD1] bg-white px-3 py-2 text-sm text-[#243229] outline-none placeholder:text-[#9AA69D] focus:border-[#5EAD68] focus:ring-2 focus:ring-[#5EAD68]/15"
          />
          <div className="flex gap-2">
            <input
              type="date"
              value={due}
              onChange={(e) => setDue(e.target.value)}
              className="min-h-11 min-w-0 flex-1 rounded-lg border border-[#CFDCD1] bg-white px-2 py-2 text-xs text-[#243229] outline-none"
            />
            <button
              onClick={submit}
              className="min-h-11 rounded-lg bg-[#4C9858] px-5 text-xs font-bold text-white shadow-sm transition hover:bg-[#40864B]"
            >
              种下
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="shrink-0 text-[11px] text-[#758078]">紧急度</span>
            <div className="grid flex-1 grid-cols-3 gap-1">
              {URGENCY_LEVELS.map((u, i) => (
                <button
                  key={u.label}
                  onClick={() => setUrgency(i as Urgency)}
                  className={`min-h-9 rounded-md px-1 text-[11px] font-semibold transition ${
                    urgency === i
                      ? 'bg-[#F5E6D8] text-[#A66835] ring-1 ring-[#DFA46D]'
                      : 'bg-white text-[#758078] hover:bg-[#EEF5EF]'
                  }`}
                >
                  {u.emoji} {u.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 rounded-lg bg-[#E8EFE9] p-1">
            <button
              onClick={() => setVerificationMode('trust')}
              className={`min-h-9 rounded-md px-2 text-[11px] font-bold transition ${
                verificationMode === 'trust' ? 'bg-white text-[#316D3B] shadow-sm' : 'text-[#758078]'
              }`}
            >
              信任完成
            </button>
            <button
              onClick={() => setVerificationMode('ai')}
              className={`min-h-9 rounded-md px-2 text-[11px] font-bold transition ${
                verificationMode === 'ai' ? 'bg-white text-[#365F86] shadow-sm' : 'text-[#758078]'
              }`}
            >
              AI 挑战
            </button>
          </div>
          <p className="text-[10px] leading-relaxed text-[#758078]">
            {verificationMode === 'trust'
              ? '默认相信你的自我记录，点击完成后立即长树并结算奖励。'
              : '上传图片接受 AI 挑战；图片仅用于本次审核，不会保存在本机存档。'}
          </p>

          <ul className="flex min-h-0 flex-col gap-1.5 overflow-y-auto pr-0.5 sm:max-h-[38vh]">
            {[...pending, ...tasks.filter((t) => t.status === 'done')].map((t) => (
              <TaskRow key={t.id} task={t} onComplete={handleComplete} />
            ))}
            {tasks.length === 0 && (
              <li className="rounded-lg border border-dashed border-[#C7D5C9] bg-white/70 px-3 py-6 text-center text-xs text-[#758078]">
                星球还很安静，种下第一个任务吧
              </li>
            )}
          </ul>

          <p className="text-center text-[10px] text-[#758078]">
            难度在创建时锁定 · 完成记录不可重复领取 · 每月 1 日开启新赛季
          </p>
        </div>
      )}
      {view === 'shop' && <Shop />}
      {view === 'warehouse' && <Warehouse />}
      {view === 'album' && <Album />}
      {view === 'stats' && <StatsPanel />}
    </aside>
  )
}
