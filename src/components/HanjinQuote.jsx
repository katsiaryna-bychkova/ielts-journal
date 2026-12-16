const QUOTES = [
  {
    kr: '상처가 나 있는 풀잎은 더 향기롭다',
    en: 'Scarred grass leaves bear more scent.',
  },
  {
    kr: '예술은 나에게 숨 쉴 수 있는 공간이야',
    en: 'Art is a space where I can breathe.',
  },
  {
    kr: '나에게 춤이란 오직 나만을 보여줄 수 있는 자리다. 또 내가 어떤 생각을 가지고 있는지 말로 표현하지 않아도 춤으로 보여줄 수 있기 때문에 나의 또 다른 언어라고 생각한다',
    en: 'Dance is a place where I can show only myself. I can express the thoughts on my mind without speaking — just through my dance. I think dancing is another language for me.',
  },
  {
    kr: '시간이 지나니까 모든 게 다 소중하더라. 팀도 그렇고. 저는 우리 팀에 대한 자부심과 모든 것들이 너무 넘쳐서 다같이 꿈을 향해 달려가는 모습이 너무 아름답고 좋았다. 같이 넘어지지 않아줘서 고맙다',
    en: 'As time passed, everything became precious. My team too. I was so full of pride for my team and everything — watching us run towards our dreams together was so beautiful and lovely. Thank you for not falling down.',
  },
]

export default function HanjinQuote() {
  const dayNumber = Math.floor(Date.now() / 86400000)
  const q = QUOTES[dayNumber % QUOTES.length]

  return (
    <div className="card">
      <div className="flex items-baseline justify-between mb-2">
        <h3 className="font-display text-xl">Quote</h3>
        <span className="text-[10px] text-ink/40">Hyunjin</span>
      </div>
      <p className="text-base text-ink/80 leading-relaxed">
        {q.kr}
      </p>
      <p className="text-sm text-ink/50 mt-1 italic">
        {q.en}
      </p>
    </div>
  )
}