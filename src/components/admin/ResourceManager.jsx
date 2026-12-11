import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { Plus, Pencil, Trash2, Search } from 'lucide-react'
import { Button, Modal, EmptyState, ErrorState, Skeleton, FormAlert } from '@/components/ui'
import { SchemaForm } from './Fields'
import { useAsync } from '@/hooks/useAsync'
import { useToast } from '@/context/ToastContext'
import { adminService } from '@/services'
import { slugify } from '@/utils/format'

/**
 * Generic list + create/edit/delete screen for any admin collection.
 * Driven by `config` from admin/schemas.js:
 *   { collection, title, singular, columns, schema, defaults, validate?, toForm?, fromForm? }
 */
export function ResourceManager({ config }) {
  const toast = useToast()
  const { data, loading, error, reload } = useAsync(() => Promise.all([adminService.list(config.collection), config.loadExtra?.()]), [config.collection])
  const [items, extra] = data || [[], null]
  const [editing, setEditing] = useState(null)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(null)
  const [q, setQ] = useState('')
  const [params, setParams] = useSearchParams()
  const blankForm = () => (config.toForm ? config.toForm(structuredClone(config.defaults || {})) : structuredClone(config.defaults || {}))

  // ?new=1 (from the dashboard quick actions) opens the "Add" form straight away.
  useEffect(() => {
    if (params.get('new') !== '1' || loading) return
    setFormError('')
    setEditing(blankForm())
    setParams((p) => { p.delete('new'); return p }, { replace: true })
  }, [params, loading]) // eslint-disable-line react-hooks/exhaustive-deps

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase()
    return t ? items.filter((it) => JSON.stringify(it).toLowerCase().includes(t)) : items
  }, [items, q])

  const schema = typeof config.schema === 'function' ? config.schema(extra) : config.schema

  const save = async () => {
    const err = config.validate?.(editing, items)
    if (err) return setFormError(err)
    setSaving(true)
    setFormError('')
    try {
      let payload = config.fromForm ? config.fromForm(editing) : editing
      if ('slug' in payload && !payload.slug) payload = { ...payload, slug: slugify(payload.name || payload.title) }
      if (payload.id) await adminService.update(config.collection, payload.id, payload)
      else await adminService.create(config.collection, payload)
      toast(`${config.singular} saved`)
      setEditing(null)
      reload()
    } catch (e) {
      setFormError(e.message)
    } finally {
      setSaving(false)
    }
  }
  const remove = async () => {
    await adminService.remove(config.collection, deleting.id)
    toast(`${config.singular} deleted`, { type: 'info' })
    setDeleting(null)
    reload()
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl">{config.title}</h1>
          {config.intro && <p className="mt-1 text-sm text-ink-soft">{config.intro}</p>}
        </div>
        {config.canCreate !== false && (
          <Button onClick={() => { setFormError(''); setEditing(blankForm()) }}>
            <Plus className="size-4" /> Add {config.singular.toLowerCase()}
          </Button>
        )}
      </div>

      <div className="relative mb-4 max-w-sm">
        <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink-soft" aria-hidden />
        <label htmlFor="rm-q" className="sr-only">Search {config.title}</label>
        <input id="rm-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${config.title.toLowerCase()}`} className="neo-in h-11 w-full rounded-full pl-11 pr-4 text-sm outline-none focus:ring-2 focus:ring-berry-400" />
      </div>

      {loading ? (
        <Skeleton className="h-64" />
      ) : error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : filtered.length === 0 ? (
        <EmptyState title={`No ${config.title.toLowerCase()} yet`}>{q ? 'Nothing matches your search.' : `Add your first ${config.singular.toLowerCase()}.`}</EmptyState>
      ) : (
        <div className="flat overflow-x-auto rounded-3xl">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="text-plum-800">
              <tr>
                {config.columns.map((c) => <th key={c.label} scope="col" className="px-5 py-4 font-bold">{c.label}</th>)}
                <th scope="col" className="px-5 py-4 text-right font-bold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((it) => (
                <tr key={it.id} className="border-t border-line align-top">
                  {config.columns.map((c) => <td key={c.label} className="px-5 py-3.5 text-ink-soft">{c.render ? c.render(it, extra) : String(it[c.key] ?? '')}</td>)}
                  <td className="whitespace-nowrap px-5 py-3 text-right">
                    {config.rowActions?.(it, reload)}
                    {config.canEdit !== false && <Button size="sm" variant="ghost" onClick={() => { setFormError(''); setEditing(config.toForm ? config.toForm(structuredClone(it)) : structuredClone(it)) }} aria-label={`Edit ${it.name || it.title || it.code || it.id}`}><Pencil className="size-4" /> Edit</Button>}
                    {config.canDelete !== false && <Button size="sm" variant="ghost" onClick={() => setDeleting(it)} aria-label={`Delete ${it.name || it.title || it.code || it.id}`}><Trash2 className="size-4" /></Button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={!!editing} onClose={() => setEditing(null)} title={`${editing?.id ? 'Edit' : 'Add'} ${config.singular.toLowerCase()}`} size="lg"
        footer={<><Button variant="secondary" onClick={() => setEditing(null)}>Cancel</Button><Button onClick={save} loading={saving}>Save</Button></>}>
        {editing && <SchemaForm schema={schema} value={editing} onChange={setEditing} />}
        <div className="mt-4"><FormAlert>{formError}</FormAlert></div>
      </Modal>
      <Modal open={!!deleting} onClose={() => setDeleting(null)} title={`Delete ${config.singular.toLowerCase()}?`} size="sm"
        footer={<><Button variant="secondary" onClick={() => setDeleting(null)}>Cancel</Button><Button variant="danger" onClick={remove}>Delete</Button></>}>
        <p className="text-sm text-ink-soft">“{deleting?.name || deleting?.title || deleting?.code}” will be removed. This cannot be undone.</p>
      </Modal>
    </div>
  )
}
