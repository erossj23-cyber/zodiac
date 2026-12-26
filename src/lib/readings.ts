export type BirthInput = { name: string; date: string; time: string; place: string }
export type Reading = BirthInput & { id: string; createdAt: string; sunSign: string; lifePath: number; birthday: number; personalYear: number; archetype: string; summary: string }

const signs = [
  ['Capricorn','The Builder'],['Aquarius','The Visionary'],['Pisces','The Mystic'],['Aries','The Pioneer'],
  ['Taurus','The Keeper'],['Gemini','The Messenger'],['Cancer','The Guardian'],['Leo','The Sovereign'],
  ['Virgo','The Analyst'],['Libra','The Harmonizer'],['Scorpio','The Transformer'],['Sagittarius','The Explorer']
]
export function reduceNumber(n: number, keepMaster = true): number {
  while (n > 9 && !(keepMaster && [11,22,33].includes(n))) n = String(n).split('').reduce((a,b)=>a+Number(b),0)
  return n
}
export function makeReading(input: BirthInput): Reading {
  const [year,month,day] = input.date.split('-').map(Number)
  const sunSign = (day >= ([20,19,21,20,21,21,23,23,23,23,22,22][month-1] ?? 20) ? signs[month % 12][0] : signs[(month+11)%12][0])
  const lifePath = reduceNumber(String(input.date).replace(/-/g,'').split('').reduce((a: number,b: string)=>a+Number(b),0))
  const birthday = reduceNumber(day)
  const personalYear = reduceNumber(day + month + new Date().getFullYear())
  const archetypes: Record<number,string> = {1:'The Magician',2:'The High Priestess',3:'The Empress',4:'The Emperor',5:'The Hierophant',6:'The Lovers',7:'The Chariot',8:'Strength',9:'The Hermit',11:'Justice',22:'The Fool',33:'The Star'}
  const archetype = archetypes[lifePath] || 'The Seeker'
  const summaries: Record<number,string> = {
    1:'Your path is about initiative, self-trust and learning to lead without losing your humanity.',
    2:'Your path explores intuition, cooperation and the quiet strength of emotional intelligence.',
    3:'Your path is expressive and creative: learning to let your voice, ideas and joy take up space.',
    4:'Your path is grounded in patience, structure and the ability to turn vision into something real.',
    5:'Your path asks for curiosity, flexibility and the courage to grow through change.',
    6:'Your path centers on care, responsibility and creating harmony without abandoning yourself.',
    7:'Your path invites reflection, study and a deeper trust in your own inner compass.',
    8:'Your path explores ambition, stewardship and using influence with integrity.',
    9:'Your path is compassionate and wide-angle, shaped by endings, wisdom and meaningful contribution.',
    11:'Your path highlights inspiration, sensitivity and translating ideals into grounded action.',
    22:'Your path pairs big-picture vision with the discipline to build something lasting.',
    33:'Your path emphasizes compassionate leadership, service and mature creative expression.'
  }
  return { ...input, id: crypto.randomUUID(), createdAt: new Date().toISOString(), sunSign, lifePath, birthday, personalYear, archetype, summary: summaries[lifePath] || 'Your path is a process of discovery. Let curiosity, reflection and consistent choices shape what comes next.' }
}