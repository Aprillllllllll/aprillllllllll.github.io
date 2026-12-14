// One-based stop numbers, with text in Chinese, English and German.
export const postcards = [
  {
    stop: 1,
    title: ['2023.02.28 · 贝叶斯来了', '28 Feb 2023 · Meeting Bayes', '28.02.2023 · Bayes zieht ein'],
    text: [
      '那时我在中南大学写本科毕业论文。论文里有贝叶斯，身边也多了一只叫贝叶斯的毛绒小狗。从那天起，他就一直陪着我。',
      'I was writing my bachelor’s thesis at Central South University. Bayes was in my research, and now there was a plush puppy named Bayes by my side, too. He’s been with me ever since.',
      'Damals schrieb ich meine Bachelorarbeit an der Central South University. Bayes kam in meiner Forschung vor, und nun saß auch ein Plüschhund namens Bayes neben mir. Seitdem begleitet er mich.'
    ]
  }
]

export function addPostcards(parent, stop, lang) {
  for (const card of postcards) {
    if (card.stop !== stop) continue
    const fold = document.createElement('details')
    fold.className = 'postcard'
    const label = document.createElement('summary')
    label.textContent = card.title[lang]
    fold.append(label)
    if (card.image) {
      const picture = document.createElement('img')
      picture.src = card.image
      picture.alt = card.alt[lang]
      fold.append(picture)
    }
    const line = document.createElement('p')
    line.textContent = card.text[lang]
    fold.append(line)
    fold.addEventListener('toggle', () => {
      if (fold.open) fold.scrollIntoView({ block: 'nearest' })
    })
    parent.insertBefore(fold, parent.querySelector('.action, [data-act="list"]'))
  }
}
