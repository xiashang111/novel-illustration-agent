import { useRef, useState } from 'react'

import PromptComposer from './PromptComposer'

const SCENARIOS = [
  {
    label: '角色立绘',
    prompt: '为我的小说主角画一张角色立绘：古风剑客，束发、玄色劲装、眉眼清冷，半身构图，水墨淡彩背景，光线柔和，细节精致，竖版 3:4。',
  },
  {
    label: '场景插画',
    prompt: '绘制小说场景插画：雨夜的旧城街巷，霓虹招牌倒映在积水中，薄雾、暖黄路灯，电影感构图，不要人物，横版 16:9。',
  },
  {
    label: '章节封面',
    prompt: '做一张小说章节封面：标题「第一章 雨夜归人」，雨夜街景与暖光，中央留出放书名的空间，氛围感强，竖版 2:3。',
  },
  {
    label: '评论区金句卡',
    prompt: '制作一张小说评论区金句配图：深蓝渐变背景，居中大字「他等了她十年」，烫金细边，简洁高级，方版 1:1。',
  },
  {
    label: '书评表情包',
    prompt: '做一张书评互动表情包：Q 版看书小猫，表情震惊，配字「这章太上头了」，圆角白底，方版 1:1。',
  },
]

const FACTS = ['无需绘画基础', '支持 JPG / PNG / WebP', '1:1 / 3:4 / 16:9 自由输出']

export default function LandingHero({
  initialPrompt,
  submitLabel,
  onStart,
}: {
  initialPrompt: string
  submitLabel: string
  onStart: (prompt: string) => void
}) {
  const [prompt, setPrompt] = useState(initialPrompt)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const pick = (text: string) => {
    setPrompt(text)
    inputRef.current?.focus()
  }

  return (
    <section className="relative isolate overflow-hidden">
      <div className="bg-glow absolute inset-x-0 -top-24 h-[560px]" aria-hidden />
      <div className="bg-grid absolute inset-x-0 -top-24 h-[560px]" aria-hidden />

      {/* 容器给到 4xl，让 14 字标题在桌面端稳定单行；正文与输入框各自再收窄 */}
      <div className="relative mx-auto max-w-4xl px-6 pt-16 pb-14 text-center sm:pt-24">
        <p
          className="border-line bg-paper/80 text-muted animate-rise inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs backdrop-blur"
          style={{ animationDelay: '40ms' }}
        >
          <span className="bg-accent size-1.5 rounded-full" aria-hidden />
          面向小说作者与书友
        </p>

        <h1
          className="text-ink animate-rise mt-6 text-[2rem] leading-[1.2] font-semibold tracking-tight text-balance sm:text-[2.7rem] lg:text-[3.25rem]"
          style={{ animationDelay: '120ms' }}
        >
          一句话，画出
          <span className="relative mx-1 whitespace-nowrap">
            {/* CJK 字身占满字框，高亮块需覆盖整个字高才像马克笔而非删除线 */}
            <span
              className="bg-accent/55 absolute inset-x-[-7px] top-[14%] bottom-[8%] -skew-x-6 rounded-[3px]"
              aria-hidden
            />
            <span className="relative">小说里</span>
          </span>
          的那个世界
        </h1>

        <p
          className="text-muted animate-rise mx-auto mt-5 max-w-xl leading-relaxed"
          style={{ animationDelay: '200ms' }}
        >
          把文字里的角色与场景变成画面。角色立绘、章节插画、评论区配图，一句话描述即可生成，还能继续精修、换背景、加文字。
        </p>

        <div className="animate-rise mx-auto mt-9 max-w-3xl" style={{ animationDelay: '280ms' }}>
          <PromptComposer
            value={prompt}
            onChange={setPrompt}
            onSubmit={() => onStart(prompt)}
            onAttach={() => onStart(prompt)}
            submitLabel={submitLabel}
            placeholder="描述你想要的小说画面，例：古风女主在雪夜梅林回眸，暖灯笼光，水墨风格，竖版 3:4…"
            inputRef={inputRef}
          />
        </div>

        <div
          className="animate-rise mt-5 flex flex-wrap justify-center gap-2"
          style={{ animationDelay: '360ms' }}
        >
          {SCENARIOS.map((scenario) => (
            <button
              key={scenario.label}
              type="button"
              onClick={() => pick(scenario.prompt)}
              className="border-line bg-paper/70 text-muted hover:border-brand hover:text-brand-strong rounded-full border px-3.5 py-1.5 text-xs transition-colors"
            >
              {scenario.label}
            </button>
          ))}
        </div>

        <ul
          className="text-faint animate-rise mt-10 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs"
          style={{ animationDelay: '440ms' }}
        >
          {FACTS.map((fact) => (
            <li key={fact} className="flex items-center gap-1.5">
              <span className="bg-line-strong size-1 rounded-full" aria-hidden />
              {fact}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
