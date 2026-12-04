import BrandMark from '@/components/BrandMark'

export default function LandingFooter() {
  return (
    <footer className="border-line border-t">
      <div className="text-faint mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-6 py-8 text-xs sm:flex-row">
        <BrandMark size="sm">
          <span className="text-muted font-medium">番茄风小说配图</span>
        </BrandMark>
        <p>为小说作者与书友打造的配图创作台 · 非番茄小说官方产品</p>
      </div>
    </footer>
  )
}
