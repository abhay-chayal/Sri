import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { book, retailers } from './src/data/book'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const link = (href: string, text: string) => `<a href="${href}" class="text-copper underline underline-offset-4">${esc(text)}</a>`

// Writes book.html with the Book page's text and links already in it, so crawlers that skip
// JavaScript can read them. React replaces it on load. Wording mirrors src/pages/Book.tsx.
function staticBookPage(): Plugin {
  return {
    name: 'static-book-page',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const index = bundle['index.html']
      if (!index || index.type !== 'asset') return this.error('index.html not found in the bundle')
      const main = `<main class="mx-auto max-w-prose px-5 py-14">
        <h1>${esc(book.title)}<span class="mt-3 block font-serif text-3xl italic text-copper">${esc(book.subtitle)}</span></h1>
        <p class="mt-5 text-lg">by ${esc(book.author)}</p>
        <p class="mt-1 text-ink-soft">Published August 27, 2026</p>
        <p class="mt-6 text-ink-soft">${esc(book.tagline)} A work of fiction about healing, trust and growth.</p>
        <h2 class="mt-12">The story</h2>
        <div class="prose-page mt-8 text-lg">${book.description.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
        <p class="mt-8 font-serif text-2xl italic">${esc(book.closing)}</p>
        <p class="mt-6 text-sm text-ink-soft">Beyond the Rumors is a work of fiction. The story and its characters are imagined.</p>
        <p class="mt-4 text-sm text-ink-soft">Featured on ${link('https://bookstagramclub.shop/journal', 'Bookstagram Club')}: ${link('https://bookstagramclub.shop/journal/beyond-the-rumors-sri-lekha-vempati', 'read the feature')}.</p>
        <h2 class="mt-12">Where to find it</h2>
        <ul class="mt-4 space-y-2">${retailers.map((r) => `<li>${link(r.href, r.name)}</li>`).join('')}</ul>
      </main>`
      const title = `${book.fullTitle} — ${book.author}`
      const description = `The official page for ${book.fullTitle}, a work of fiction by ${book.author}. Description, details and retailer links.`
      const source = String(index.source)
        .replace(/<title>.*?<\/title>/, () => `<title>${esc(title)}</title>`)
        .replace(/(<meta name="description" content=")[^"]*/, (_m, start) => start + esc(description))
        .replace('<div id="root">', () => `<div id="root">\n      ${main}`)
      this.emitFile({ type: 'asset', fileName: 'book.html', source })
    },
  }
}

export default defineConfig({ plugins: [react(), staticBookPage()] })
