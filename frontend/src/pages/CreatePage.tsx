import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import AssetLibrary from '@/components/AssetLibrary'
import GenerateForm from '@/components/GenerateForm'
import ImageDropzone from '@/components/ImageDropzone'
import { errorMessage } from '@/hooks/useAuth'
import { useAssetLibrary, useUploadAsset } from '@/hooks/useAssets'
import { useGenerate } from '@/hooks/useRun'
import { useCreateSession } from '@/hooks/useSessions'
import { readPromptDraft, savePromptDraft } from '@/lib/promptDraft'


const TEMPLATES = [
  { label: '角色立绘', prompt: '为我的小说主角画一张角色立绘：古风剑客，束发、玄色劲装、眉眼清冷，半身构图，水墨淡彩背景，光线柔和，细节精致，竖版 3:4。' },
  { label: '场景插画', prompt: '绘制小说场景插画：雨夜的旧城街巷，霓虹招牌倒映在积水中，薄雾、暖黄路灯，电影感构图，不要人物，横版 16:9。' },
  { label: '章节封面', prompt: '做一张小说章节封面：标题「第一章 雨夜归人」，雨夜街景与暖光，中央留出放书名的空间，氛围感强，竖版 2:3。' },
  { label: '评论区金句卡', prompt: '制作一张小说评论区金句配图：深蓝渐变背景，居中大字「他等了她十年」，烫金细边，简洁高级，方版 1:1。' },
  { label: '书评表情包', prompt: '做一张书评互动表情包：Q 版看书小猫，表情震惊，配字「这章太上头了」，圆角白底，方版 1:1。' },
]

export default function CreatePage() {
  const navigate = useNavigate()
  const [prompt, setPrompt] = useState(readPromptDraft())
  const { data: groups = [], isPending } = useAssetLibrary()
  const upload = useUploadAsset()
  const generate = useGenerate()
  const createSession = useCreateSession()

  const pick = (text: string) => {
    setPrompt(text)
    savePromptDraft(text)
  }

  const openEditor = (assetId: string) =>
    createSession.mutate(
      { current_asset_id: assetId },
      { onSuccess: (session) => navigate(`/editor/${session.id}`) },
    )

  return (
    <div className="mx-auto max-w-4xl px-8 py-10">
      <h1 className="text-ink mb-6 text-2xl font-semibold tracking-tight">写图</h1>

      <section className="mb-4">
        <h2 className="text-muted mb-2 text-sm font-medium">小说配图模板 · 点一下填入</h2>
        <div className="flex flex-wrap gap-2">
          {TEMPLATES.map((t) => (
            <button
              key={t.label}
              type="button"
              onClick={() => pick(t.prompt)}
              className="border-line bg-paper text-muted hover:border-brand hover:text-brand-strong rounded-full border px-3.5 py-1.5 text-xs transition-colors"
            >
              {t.label}
            </button>
          ))}
        </div>
      </section>

      <GenerateForm
        value={prompt}
        onChange={(v) => { setPrompt(v); savePromptDraft(v) }}
        pending={generate.isPending}
        onSubmit={(input) =>
          generate.mutate(input, {
            onSuccess: (run) => {
              savePromptDraft('')
              setPrompt('')
              navigate(`/candidates/${run.id}`)
            },
          })
        }
      />
      {generate.isError && (
        <p className="text-danger mt-2 text-sm">{errorMessage(generate.error)}</p>
      )}

      <section className="mt-10">
        <h2 className="text-muted mb-3 text-sm font-medium">上传已有配图继续精修</h2>
        <ImageDropzone
          onFile={(file) => upload.mutate(file, { onSuccess: (asset) => openEditor(asset.id) })}
          disabled={upload.isPending || createSession.isPending}
        />
        {upload.isError && (
          <p className="text-danger mt-2 text-sm">{errorMessage(upload.error)}</p>
        )}
      </section>

      <section className="mt-10">
        <h2 className="text-muted mb-3 text-sm font-medium">历史配图</h2>

        {isPending ? (
          <p className="text-faint text-sm">加载中…</p>
        ) : groups.length === 0 ? (
          <p className="text-faint text-sm">还没有配图，先描述画面或上传一张图片。</p>
        ) : (
          <AssetLibrary
            groups={groups}
            onOpenSession={(sessionId) => navigate(`/editor/${sessionId}`)}
            onOpenAsset={openEditor}
          />
        )}
      </section>
    </div>
  )
}
