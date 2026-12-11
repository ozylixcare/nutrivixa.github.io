import { useId, useState } from 'react'
import { Plus, Trash2, Upload, ArrowUp, ArrowDown } from 'lucide-react'
import { Input, Textarea, Select, Checkbox, Button, ImageSlot } from '@/components/ui'
import { slugify } from '@/utils/format'

/**
 * Schema-driven form fields for the admin panel. Each field:
 *   { name, label, type, options?, fields? (for list), hint?, required? }
 * Types: text, textarea, number, select, multiselect, checkbox, image,
 *        images, lines, tags, list, blocks, slug
 * Because forms are built from schemas (admin/schemas.js), new products,
 * categories and variants can be added with no code changes.
 */

/** Resize an uploaded image in the browser so it fits in mock storage. */
export async function fileToDataUrl(file, maxSize = 1400, quality = 0.82) {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/webp', quality)
}

export function ImageField({ label, value, onChange, hint }) {
  const v = value || { src: '', alt: '' }
  const [busy, setBusy] = useState(false)
  const id = useId()
  const upload = async (file) => {
    if (!file) return
    setBusy(true)
    try {
      onChange({ ...v, src: await fileToDataUrl(file), alt: v.alt || file.name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' ') })
    } finally {
      setBusy(false)
    }
  }
  return (
    <fieldset className="neo-in rounded-2xl p-4">
      {label && <legend className="px-1 text-sm font-semibold text-plum-800">{label}</legend>}
      <div className="flex gap-4">
        <div className="w-28 shrink-0"><ImageSlot image={v} ratio="square" rounded="rounded-xl" label={false} /></div>
        <div className="min-w-0 flex-1 space-y-3">
          <Input label="Alt text (describe the image)" value={v.alt} onChange={(e) => onChange({ ...v, alt: e.target.value })} hint={hint || 'Required for accessibility and SEO'} />
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor={id} className="neo-sm inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-4 text-sm font-semibold text-plum-800 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-berry-500">
              <Upload className="size-4" /> {busy ? 'Processing…' : v.src ? 'Replace' : 'Upload'}
              <input id={id} type="file" accept="image/*" className="sr-only" onChange={(e) => upload(e.target.files[0])} />
            </label>
            {v.src && <Button size="sm" variant="ghost" onClick={() => onChange({ ...v, src: '' })}>Remove image</Button>}
          </div>
          <Input label="…or image URL" value={v.src?.startsWith('data:') ? '' : v.src} placeholder={v.src?.startsWith('data:') ? 'Uploaded file' : 'https://…'} onChange={(e) => onChange({ ...v, src: e.target.value })} />
        </div>
      </div>
    </fieldset>
  )
}

function ListField({ field, value = [], onChange }) {
  const blank = Object.fromEntries(field.fields.map((f) => [f.name, f.default ?? (f.type === 'number' ? 0 : f.type === 'checkbox' ? false : '')]))
  const update = (i, row) => onChange(value.map((r, j) => (j === i ? row : r)))
  const move = (i, d) => {
    const next = [...value]
    const [x] = next.splice(i, 1)
    next.splice(i + d, 0, x)
    onChange(next)
  }
  return (
    <fieldset className="space-y-3">
      <legend className="mb-2 text-sm font-semibold text-plum-800">{field.label}</legend>
      {field.hint && <p className="-mt-1 text-xs text-ink-soft">{field.hint}</p>}
      {value.map((row, i) => (
        <div key={i} className="neo-sm rounded-2xl p-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {field.fields.map((f) => (
              <FieldControl key={f.name} field={f} value={row[f.name]} onChange={(val) => update(i, { ...row, [f.name]: val })} />
            ))}
          </div>
          <div className="mt-3 flex gap-1">
            <Button size="sm" variant="ghost" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up"><ArrowUp className="size-4" /></Button>
            <Button size="sm" variant="ghost" disabled={i === value.length - 1} onClick={() => move(i, 1)} aria-label="Move down"><ArrowDown className="size-4" /></Button>
            <Button size="sm" variant="ghost" onClick={() => onChange(value.filter((_, j) => j !== i))}><Trash2 className="size-4" /> Remove</Button>
          </div>
        </div>
      ))}
      <Button size="sm" variant="secondary" onClick={() => onChange([...value, { ...blank, ...(field.newRow?.() || {}) }])}><Plus className="size-4" /> Add {field.itemLabel || 'row'}</Button>
    </fieldset>
  )
}

/** Convert article blocks <-> simple text ("## heading", "- item"). */
export const blocksToText = (blocks = []) =>
  blocks.map((b) => (b.type === 'h2' ? `## ${b.text}` : b.type === 'h3' ? `### ${b.text}` : b.type === 'ul' ? b.items.map((t) => `- ${t}`).join('\n') : b.text)).join('\n\n')
export const textToBlocks = (text = '') =>
  text.split(/\n{2,}/).map((chunk) => chunk.trim()).filter(Boolean).map((c) => {
    if (c.startsWith('### ')) return { type: 'h3', text: c.slice(4) }
    if (c.startsWith('## ')) return { type: 'h2', text: c.slice(3) }
    if (c.split('\n').every((l) => l.trim().startsWith('- '))) return { type: 'ul', items: c.split('\n').map((l) => l.trim().slice(2)) }
    return { type: 'p', text: c.replace(/\n/g, ' ') }
  })

export function FieldControl({ field: f, value, onChange, all }) {
  switch (f.type) {
    case 'textarea':
      return <Textarea label={f.label} hint={f.hint} required={f.required} value={value ?? ''} onChange={(e) => onChange(e.target.value)} rows={f.rows || 3} className={f.wide ? 'sm:col-span-full' : ''} />
    case 'number':
      return <Input type="number" label={f.label} hint={f.hint} required={f.required} value={value ?? ''} onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))} step={f.step || 'any'} />
    case 'select':
      return <Select label={f.label} hint={f.hint} required={f.required} value={value ?? ''} onChange={(e) => onChange(e.target.value)} options={typeof f.options === 'function' ? f.options(all) : f.options} placeholder={f.placeholder || 'Choose…'} />
    case 'multiselect': {
      const opts = typeof f.options === 'function' ? f.options(all) : f.options
      const set = new Set(value || [])
      return (
        <fieldset className="sm:col-span-full">
          <legend className="mb-2 text-sm font-semibold text-plum-800">{f.label}</legend>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {opts.map((o) => <Checkbox key={o.value} label={o.label} checked={set.has(o.value)} onChange={() => { set.has(o.value) ? set.delete(o.value) : set.add(o.value); onChange([...set]) }} />)}
          </div>
        </fieldset>
      )
    }
    case 'checkbox':
      return <Checkbox className="self-end pb-3" label={f.label} checked={!!value} onChange={(e) => onChange(e.target.checked)} />
    case 'image':
      return <div className="sm:col-span-full"><ImageField label={f.label} value={value} onChange={onChange} /></div>
    case 'images':
      return (
        <div className="space-y-3 sm:col-span-full">
          <p className="text-sm font-semibold text-plum-800">{f.label}</p>
          {(value || []).map((img, i) => (
            <div key={i} className="relative">
              <ImageField label={`Image ${i + 1}${i === 0 ? ' (main)' : ''}`} value={img} onChange={(v) => onChange(value.map((x, j) => (j === i ? v : x)))} />
              <Button size="sm" variant="ghost" className="mt-1" onClick={() => onChange(value.filter((_, j) => j !== i))}><Trash2 className="size-4" /> Remove slot</Button>
            </div>
          ))}
          <Button size="sm" variant="secondary" onClick={() => onChange([...(value || []), { src: '', alt: '' }])}><Plus className="size-4" /> Add image slot</Button>
        </div>
      )
    case 'lines':
      return <Textarea label={f.label} hint={f.hint || 'One item per line'} value={(value || []).join('\n')} onChange={(e) => onChange(e.target.value.split('\n'))} rows={f.rows || 4} className="sm:col-span-full" onBlur={(e) => onChange(e.target.value.split('\n').map((s) => s.trim()).filter(Boolean))} />
    case 'tags':
      return <Input label={f.label} hint={f.hint || 'Comma separated'} value={(value || []).join(', ')} onChange={(e) => onChange(e.target.value.split(',').map((s) => s.trimStart()))} onBlur={(e) => onChange(e.target.value.split(',').map((s) => s.trim()).filter(Boolean))} />
    case 'list':
      return <div className="sm:col-span-full"><ListField field={f} value={value} onChange={onChange} /></div>
    case 'blocks':
      return <Textarea label={f.label} hint='Separate paragraphs with a blank line. Start a line with "## " for a heading and "- " for a bullet.' value={blocksToText(value)} onChange={(e) => onChange(textToBlocks(e.target.value))} rows={14} className="sm:col-span-full" />
    case 'slug':
      return <Input label={f.label} hint={f.hint || 'Used in the page address. Leave blank to generate from the name.'} value={value ?? ''} onChange={(e) => onChange(slugify(e.target.value))} />
    default:
      return <Input label={f.label} hint={f.hint} required={f.required} value={value ?? ''} onChange={(e) => onChange(e.target.value)} type={f.inputType || 'text'} />
  }
}

/** Render a full schema as a responsive grid of fields. */
export function SchemaForm({ schema, value, onChange }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {schema.map((f) =>
        f.section ? (
          <h3 key={f.section} className="mt-4 border-t border-line pt-5 text-lg first:mt-0 first:border-0 first:pt-0 sm:col-span-full">{f.section}</h3>
        ) : (
          <FieldControl key={f.name} field={f} value={value[f.name]} all={value} onChange={(v) => onChange({ ...value, [f.name]: v })} />
        ),
      )}
    </div>
  )
}
