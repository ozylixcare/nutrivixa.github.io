import React, { useState, useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import {
  LayoutDashboard,
  ChartNoAxesCombined,
  Radio,
  CalendarDays,
  ShoppingBag,
  Undo2,
  Package,
  Boxes,
  TicketPercent,
  Users,
  PanelsTopLeft,
  GalleryHorizontal,
  Images,
  Image,
  Send,
  MousePointerClick,
  MessageCircle,
  Sparkles,
  Bot,
  Workflow,
  CreditCard,
  Wallet,
  Receipt,
  MapPin,
  Gauge,
  History,
  Contact,
  Plug,
  Database,
  Settings,
  Menu,
  X,
  ChevronRight,
  ArrowUpRight,
  Search,
  Plus,
  Leaf,
  ArrowRight,
  Check,
  Clock,
  IndianRupee,
  ClipboardList,
  RotateCcw,
} from 'lucide-react'
import { groups, sample, options, key, insights, date, money } from './model'
import './style.css'

const pages = Object.values(groups).flat()
const icons = [
  LayoutDashboard,
  ChartNoAxesCombined,
  Radio,
  CalendarDays,
  ShoppingBag,
  Undo2,
  Package,
  Boxes,
  TicketPercent,
  Users,
  PanelsTopLeft,
  GalleryHorizontal,
  Images,
  Image,
  Send,
  MousePointerClick,
  MessageCircle,
  Sparkles,
  Bot,
  Workflow,
  CreditCard,
  Wallet,
  Receipt,
  MapPin,
  Gauge,
  History,
  Contact,
  Plug,
  Database,
  Settings,
]
const logo = import.meta.env.BASE_URL + 'brand/logo.webp'
const readPage = () =>
  pages.find((p) => slug(p) === location.hash.slice(1)) || 'Dashboard'
const slug = (p) => p.toLowerCase().replaceAll(' ', '-')
function load() {
  try {
    return JSON.parse(localStorage.getItem(key)) || sample()
  } catch {
    return sample()
  }
}
function Art() {
  return (
    <svg className="art" viewBox="0 0 400 180" fill="none" aria-hidden="true">
      <circle cx="252" cy="100" r="122" fill="#fff" opacity=".32" />
      {[90, 98, 138].map((r) => (
        <circle key={r} cx="252" cy="100" r={r} stroke="white" opacity=".7" />
      ))}
      {[
        ['translate(193 209) rotate(22)', '#648439'],
        ['translate(282 213) rotate(-38)', '#9e1c72'],
        ['translate(235 230) rotate(55)', '#5a0c3c'],
      ].map(([transform, color]) => (
        <g key={color} transform={transform} stroke={color}>
          <path d="M0 0Q-20 -89 5 -200" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <g
              key={i}
              transform={
                'translate(' +
                (-8 + i * i * 0.34) +
                ' ' +
                (-50 - i * 22) +
                ') scale(' +
                (i % 2 ? -1 : 1) * (1 - i * 0.07) +
                ' ' +
                (1 - i * 0.07) +
                ')'
              }
            >
              <path
                d="M0 0Q5 -45 63 -60Q54 -4 0 0Z"
                fill={color}
                fillOpacity=".15"
              />
              <path d="M0 0Q32 -26 63 -60M20 -18L26 -38M34 -32L52 -39" />
            </g>
          ))}
        </g>
      ))}
    </svg>
  )
}
function Sales({ db }) {
  const [range, set] = useState(7)
  const { paid, revenue } = insights(db)
  const data = Array.from({ length: range }, (_, i) => {
    const day = date(i - range + 1)
    return [day, revenue(paid.filter((o) => o.Date === day))]
  })
  const max = Math.max(1, ...data.map((d) => d[1]))
  return (
    <section className="sales">
      <div className="row">
        <h2>Sales trend</h2>
        <select
          aria-label="Sales period"
          value={range}
          onChange={(e) => set(+e.target.value)}
        >
          {[7, 14, 30].map((n) => (
            <option key={n} value={n}>
              Last {n} days
            </option>
          ))}
        </select>
      </div>
      <p>{money(data.reduce((s, d) => s + d[1], 0))} in paid orders</p>
      <div className="bars">
        {data.map(([day, v], i) => (
          <div
            key={day}
            tabIndex="0"
            aria-label={day + ' ' + money(v)}
            data-total={money(v)}
          >
            <i style={{ height: (v / max) * 95 + '%' }} />
            <small>{range < 15 || i % 5 === 0 ? day.slice(-2) : ''}</small>
          </div>
        ))}
      </div>
    </section>
  )
}
function Overview({ db, go, edit, home }) {
  const { valid, paid, revenue, stock, open } = insights(db)
  return (
    <>
      {home && (
        <div className="hero">
          <Art />
          <div>
            <b className="tag">
              {new Date().toLocaleDateString('en-IN', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
              })}
            </b>
            <h1>Store overview</h1>
            <button className="primary" onClick={() => go('Orders')}>
              Manage orders <ArrowRight />
            </button>
          </div>
        </div>
      )}
      <div className="metrics">
        {[
          [IndianRupee, 'Paid sales', money(revenue(paid)), 'Payments'],
          [ShoppingBag, 'Orders', valid.length, 'Orders'],
          [Users, 'Customers', db.Customers.length, 'Customers'],
          [
            Boxes,
            'Units in stock',
            db.Products.filter((p) => p.Status === 'Active').reduce(
              (s, p) => s + p.Stock,
              0,
            ),
            'Inventory',
          ],
        ].map(([Icon, title, n, target]) => (
          <button key={title} onClick={() => go(target)}>
            <span className="bubble">
              <Icon />
            </span>
            <span>
              {title}
              <strong>{n}</strong>
            </span>
            <ArrowUpRight />
          </button>
        ))}
      </div>
      <div className="split">
        <Sales db={db} />
        <section>
          <h2>Needs attention</h2>
          {[
            [ClipboardList, 'Ready to process', open.length, 'Orders'],
            [Package, 'Low stock', stock.length, 'Inventory'],
            [
              Undo2,
              'Return requests',
              db.Returns.filter((r) => r.Status === 'Requested').length,
              'Returns',
            ],
          ].map(([Icon, label, count, to]) => (
            <button className="task" key={to} onClick={() => go(to)}>
              <Icon />
              {label}
              <b>{count}</b>
              <ChevronRight />
            </button>
          ))}
        </section>
      </div>
      <section>
        <div className="row">
          <h2>Recent orders</h2>
          <button onClick={() => go('Orders')}>
            View all <ArrowRight />
          </button>
        </div>
        <Table
          rows={db.Orders.slice(0, 5)}
          action={(r) => edit('Orders', r)}
          columns={['Order', 'Customer', 'Date', 'Total', 'Status']}
        />
      </section>
    </>
  )
}
function Table({ rows, columns, action }) {
  if (!rows.length) return <p>No matching records.</p>
  const fields = columns || Object.keys(rows[0])
  return (
    <div className="scroll">
      <table>
        <thead>
          <tr>
            {fields.map((f) => (
              <th key={f}>{f}</th>
            ))}
            {action && <th />}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} onClick={() => action?.(r)}>
              {fields.map((f) => (
                <td key={f} data-field={f}>
                  {f === 'Image' ? (
                    <img width="76" alt="" src={r.Image || logo} />
                  ) : ['Status', 'Payment'].includes(f) ? (
                    <span
                      className={
                        'pill ' +
                        ([
                          'Paid',
                          'Delivered',
                          'Active',
                          'Done',
                          'Connected',
                        ].includes(r[f])
                          ? 'green'
                          : '')
                      }
                    >
                      {r[f]}
                    </span>
                  ) : ['Total', 'Price', 'Amount'].includes(f) ? (
                    money(r[f])
                  ) : f === 'Percent' ? (
                    r[f] + '%'
                  ) : (
                    r[f]
                  )}
                </td>
              ))}
              {action && (
                <td>
                  <button aria-label={'Open ' + r[fields[0]]}>
                    <ChevronRight />
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
function Records({ page, db, edit, save }) {
  const [q, search] = useState(''),
    [filter, set] = useState('All')
  const { paid, revenue, stock, open } = insights(db)
  let target =
    { Inventory: 'Products', Payments: 'Orders', Invoices: 'Orders' }[page] ||
    page
  let rows = db[target],
    columns,
    notice,
    action = (r) => edit(target, r)
  switch (page) {
    case 'Inventory':
      notice =
        stock.length +
        ' active packs at or below ' +
        db.Settings[0].Threshold +
        ' units'
      columns = ['SKU', 'Pack', 'Stock', 'Status']
      break
    case 'Payments':
      columns = ['Order', 'Customer', 'Total', 'Payment']
      break
    case 'Invoices':
      columns = ['Order', 'Date', 'Customer', 'Total', 'Payment']
      action = (r) => edit('Invoice', r)
      break
    case 'Finance':
      notice =
        'Paid sales less recorded expenses · ' +
        money(revenue(paid) - rows.reduce((s, r) => s + r.Amount, 0))
      break
    case 'Live visitors':
      rows = ['Home', 'Shop', 'Ovabloom', 'Cart'].map((Page, i) => ({
        Page,
        Visitors: [12, 8, 6, 2][i],
        Device: i % 2 ? 'Desktop' : 'Mobile',
      }))
      notice = 'Sample snapshot · Live tracking is off'
      break
    case 'Geo analytics':
      rows = [...new Set(db.Customers.map((c) => c.City))].map((City) => {
        const names = db.Customers.filter((c) => c.City === City).map(
          (c) => c.Name,
        )
        return {
          City,
          Customers: names.length,
          Orders: db.Orders.filter((o) => names.includes(o.Customer)).length,
          Total: revenue(paid.filter((o) => names.includes(o.Customer))),
        }
      })
      break
    case 'Customer behaviour':
      rows = db.Customers.map((c) => ({
        Customer: c.Name,
        Orders: db.Orders.filter((o) => o.Customer === c.Name).length,
        Total: revenue(paid.filter((o) => o.Customer === c.Name)),
      }))
      break
    case 'Performance':
      notice = 'Illustrative metrics · No monitoring connected'
      rows = [
        { Page: 'Home', LCP: '1.7 s', CLS: '0.04' },
        { Page: 'Shop', LCP: '1.9 s', CLS: '0.02' },
      ]
      break
    case 'Integrations':
      rows = ['Payments', 'Shipping', 'WhatsApp', 'Email', 'AI'].map(
        (Service) => ({ Service, Status: 'Disconnected' }),
      )
      break
    case 'Database':
      rows = Object.entries(db).map(([Collection, items]) => ({
        Collection,
        Records: items.length,
      }))
      notice = 'Demo records in this browser only. No database connection.'
      break
    case 'AI assistant':
      return (
        <section>
          <h2>Store briefing</h2>
          <p>Local summaries from sample data. AI is disconnected.</p>
          {[
            ['Orders to process', open.map((o) => o.Order).join(', ')],
            [
              'Restock list',
              stock.map((p) => p.SKU + ' · ' + p.Stock + ' left').join(', '),
            ],
            ['Paid sales', money(revenue(paid))],
          ].map(([label, value]) => (
            <details key={label}>
              <summary>{label}</summary>
              <p>{value || 'Nothing pending'}</p>
            </details>
          ))}
        </section>
      )
    case 'Settings':
      notice =
        'Threshold controls low stock alerts. Use fictional details only.'
      break
    case 'Calendar':
      rows = [...rows].sort((a, b) => a.Date.localeCompare(b.Date))
      break
    case 'Automation':
    case 'Staff':
    case 'WhatsApp':
    case 'Marketing':
    case 'AI team':
      notice = 'Planning only. Nothing runs, sends or grants access.'
      break
  }
  const editable = !!db[target] && page !== 'Audit log'
  const add =
    editable && target === page && !['Settings', 'Store editor'].includes(page)
  const field = page === 'Payments' ? 'Payment' : 'Status'
  const states = [...new Set(rows.map((r) => r[field]).filter(Boolean))]
  const result = rows.filter(
    (r) =>
      (filter === 'All' || r[field] === filter) &&
      Object.entries(r).some(
        ([k, v]) =>
          k !== 'Image' && String(v).toLowerCase().includes(q.toLowerCase()),
      ),
  )
  const hero = db['Store editor'][0]
  return (
    <>
      {page === 'Store editor' && (
        <div className="hero">
          <Art />
          <div>
            <b className="tag">Homepage preview</b>
            <h2>{hero.Heading}</h2>
            <p>{hero.Copy}</p>
            <b>{hero.Button}</b>
          </div>
        </div>
      )}
      <section>
        {notice && <p>{notice}</p>}
        <div className="tools">
          <label className="search">
            <Search />
            <input
              placeholder={'Search ' + page.toLowerCase()}
              value={q}
              onChange={(e) => search(e.target.value)}
            />
          </label>
          {!!states.length && (
            <select
              aria-label={'Filter ' + field}
              value={filter}
              onChange={(e) => set(e.target.value)}
            >
              {['All', ...states].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          )}
          {add && (
            <button className="primary" onClick={() => edit(target)}>
              <Plus />
              Add record
            </button>
          )}
        </div>
        <Table
          rows={result}
          columns={columns}
          action={editable ? action : null}
        />
      </section>
      {['Settings', 'Database'].includes(page) && (
        <button
          className="reset"
          onClick={() =>
            confirm('Replace all local changes with the original samples?') &&
            save(sample(), 'Demo reset')
          }
        >
          <RotateCcw /> Reset demo
        </button>
      )}
    </>
  )
}
function Editor({ modal: [type, item], db, close, save }) {
  const dialog = useRef()
  useEffect(() => {
    dialog.current.showModal()
  }, [])
  const invoice = type === 'Invoice'
  const fields = sample()[type]?.[0] || item
  const [draft, update] = useState(
    () =>
      item ||
      Object.fromEntries(
        Object.entries(fields).map(([k, v]) => [
          k,
          k === 'Date'
            ? date()
            : k === 'Status' || k === 'Payment'
              ? v
              : options[type]?.[k]?.[0] || '',
        ]),
      ),
  )
  const set = (k, v) => update((old) => ({ ...old, [k]: v }))
  const choices = {
    Status: fields.Status === 'Active' ? ['Active', 'Paused'] : [fields.Status],
    Date: null,
    ...options[type],
  }
  if (type === 'Orders') {
    choices.Customer = db.Customers.map((c) => c.Name)
    choices.SKU = db.Products.map((p) => p.SKU)
  }
  if (type === 'Returns') choices.Order = db.Orders.map((o) => o.Order)
  function remove() {
    if (!confirm('Remove this sample record?')) return
    save(
      { ...db, [type]: db[type].filter((r) => r !== item) },
      'Removed from ' + type,
    )
    close()
  }
  function submit(e) {
    e.preventDefault()
    const row = { ...draft }
    for (const k in fields) {
      if (typeof fields[k] === 'number') row[k] = Number(row[k])
      else if (k !== 'Image' && !(row[k] = row[k].trim()))
        return alert('Enter ' + k)
    }
    const id = {
      Products: 'SKU',
      Customers: 'Name',
      Orders: 'Order',
      Discounts: 'Code',
    }[type]
    if (
      id &&
      db[type].some(
        (r) => r !== item && r[id].toLowerCase() === row[id].toLowerCase(),
      )
    )
      return alert(id + ' already exists')
    const next = {
      ...db,
      [type]: item
        ? db[type].map((r) => (r === item ? row : r))
        : [row, ...db[type]],
    }
    if (type === 'Customers' && item)
      next.Orders = db.Orders.map((o) =>
        o.Customer === item.Name ? { ...o, Customer: row.Name } : o,
      )
    save(next, (item ? 'Updated ' : 'Added ') + type)
    close()
  }
  return (
    <dialog ref={dialog} onCancel={close}>
      <div className="row">
        <h2>{type}</h2>
        <button aria-label="Close" onClick={close}>
          <X />
        </button>
      </div>
      <p>Demo only · Use fictional data</p>
      {invoice ? (
        <>
          <img width="145" src={logo} alt="Nutrivixa" />
          <h3>Sample invoice · {item.Order}</h3>
          <p>
            {item.Date} · {item.Customer}
          </p>
          <p>
            {item.SKU} · {item.Payment}
          </p>
          <h2>{money(item.Total)}</h2>
          <button className="primary" onClick={() => window.print()}>
            Print sample
          </button>
        </>
      ) : (
        <form onSubmit={submit}>
          {Object.entries(fields).map(([k, v]) => (
            <label key={k}>
              {k}
              {k === 'Image' ? (
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => {
                    const file = e.target.files[0]
                    if (!file) return
                    if (
                      file.size > 500000 ||
                      !['image/png', 'image/jpeg', 'image/webp'].includes(
                        file.type,
                      )
                    ) {
                      e.target.value = ''
                      return alert('Choose a PNG, JPG or WebP up to 500 KB')
                    }
                    const reader = new FileReader()
                    reader.onload = () => set(k, reader.result)
                    reader.readAsDataURL(file)
                  }}
                />
              ) : choices[k] ? (
                <select
                  required
                  value={draft[k]}
                  onChange={(e) => {
                    const value = e.target.value
                    set(k, value)
                    if (k === 'SKU')
                      set(
                        'Total',
                        db.Products.find((p) => p.SKU === value)?.Price ?? '',
                      )
                  }}
                >
                  <option value="">Select</option>
                  {choices[k].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              ) : (
                <input
                  required
                  readOnly={!!item && ['Order', 'SKU'].includes(k)}
                  type={
                    typeof v === 'number'
                      ? 'number'
                      : k === 'Email'
                        ? 'email'
                        : ['Date', 'Expires'].includes(k)
                          ? 'date'
                          : 'text'
                  }
                  min="0"
                  max={k === 'Percent' ? 100 : undefined}
                  maxLength="180"
                  value={draft[k]}
                  onChange={(e) => set(k, e.target.value)}
                />
              )}
            </label>
          ))}
          <button className="primary">
            <Check />
            Save locally
          </button>
          {item &&
            ![
              'Settings',
              'Store editor',
              'Customers',
              'Orders',
              'Products',
            ].includes(type) && (
              <button type="button" onClick={remove}>
                Remove record
              </button>
            )}
        </form>
      )}
    </dialog>
  )
}
function App() {
  const [db, setDb] = useState(load),
    [page, setPage] = useState(readPage),
    [menu, toggle] = useState(false),
    [modal, show] = useState(null),
    [message, notify] = useState('')
  const edit = (type, item) => show([type, item])
  function go(p) {
    location.hash = slug(p)
    toggle(false)
  }
  useEffect(() => {
    const route = () => {
      setPage(readPage())
      toggle(false)
      show(null)
      window.scrollTo(0, 0)
    }
    const escape = (e) => {
      if (e.key === 'Escape') toggle(false)
    }
    window.addEventListener('hashchange', route)
    window.addEventListener('keydown', escape)
    return () => {
      window.removeEventListener('hashchange', route)
      window.removeEventListener('keydown', escape)
    }
  }, [])
  useEffect(() => {
    if (message) {
      const id = setTimeout(() => notify(''), 2900)
      return () => clearTimeout(id)
    }
  }, [message])
  function save(next, action) {
    const data = {
      ...next,
      'Audit log': [
        { Activity: action, Time: new Date().toLocaleString() },
        ...next['Audit log'],
      ].slice(0, 150),
    }
    setDb(data)
    try {
      localStorage.setItem(key, JSON.stringify(data))
      notify('Saved in this browser')
    } catch {
      notify('Storage unavailable. Changes last until reload.')
    }
  }
  const home = page === 'Dashboard'
  return (
    <>
      {menu && (
        <button
          aria-label="Dismiss menu"
          className="veil"
          onClick={() => toggle(false)}
        />
      )}
      <aside className={menu ? 'shown' : ''}>
        <div className="brand">
          <img src={logo} alt="Nutrivixa Healthcare" />
          <button
            className="mobile"
            aria-label="Close menu"
            onClick={() => toggle(false)}
          >
            <X />
          </button>
        </div>
        <nav>
          {Object.entries(groups).map(([group, list]) => (
            <div key={group}>
              <b className="tag">{group}</b>
              {list.map((p) => {
                const Icon = icons[pages.indexOf(p)]
                return (
                  <button
                    key={p}
                    aria-current={page === p ? 'page' : undefined}
                    onClick={() => go(p)}
                  >
                    <Icon />
                    {p}
                    {p === 'Orders' && (
                      <small>{insights(db).open.length}</small>
                    )}
                  </button>
                )
              })}
            </div>
          ))}
        </nav>
        <button className="account" onClick={() => go('Settings')}>
          <span className="bubble">
            <Leaf />
          </span>
          Store settings
          <Settings />
        </button>
      </aside>
      <main>
        <header>
          <button
            className="mobile"
            aria-label="Open menu"
            onClick={() => toggle(true)}
          >
            <Menu />
          </button>
          <img className="mobile" src={logo} alt="Nutrivixa" />
          <span>
            Store admin <ChevronRight /> <b>{page}</b>
          </span>
          <button className="pill green" onClick={() => go('Database')}>
            ● &nbsp; Local demo
          </button>
          <button aria-label="Activity" onClick={() => go('Audit log')}>
            <Clock />
          </button>
          <button
            className="avatar"
            aria-label="Settings"
            onClick={() => go('Settings')}
          >
            NV
          </button>
        </header>
        <article key={page}>
          {!home && <h1>{page}</h1>}
          {home || page === 'Analytics' ? (
            <Overview {...{ db, go, edit, home }} />
          ) : (
            <Records {...{ db, page, edit, save }} />
          )}
        </article>
      </main>
      <footer>
        {['Dashboard', 'Orders', 'Products', 'Customers'].map((p) => {
          const Icon = icons[pages.indexOf(p)]
          return (
            <button
              key={p}
              onClick={() => go(p)}
              aria-current={p === page ? 'page' : undefined}
            >
              <Icon />
              {p === 'Dashboard' ? 'Home' : p}
            </button>
          )
        })}
        <button onClick={() => toggle(true)}>
          <Menu />
          More
        </button>
      </footer>
      {modal && <Editor {...{ modal, db, save }} close={() => show(null)} />}
      {message && (
        <div className="toast" role="status">
          {message}
        </div>
      )}
    </>
  )
}
createRoot(document.getElementById('root')).render(<App />)
