export const key = 'nutrivixa.admin.sandbox.v1'
export const money = (n) => '₹' + Number(n).toLocaleString('en-IN')
export const date = (days = 0) => {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-')
}
export const groups = {
  Overview: ['Dashboard', 'Analytics', 'Live visitors', 'Calendar'],
  Commerce: [
    'Orders',
    'Returns',
    'Products',
    'Inventory',
    'Discounts',
    'Customers',
  ],
  Storefront: ['Store editor', 'Banners', 'Photo library', 'Site images'],
  Growth: [
    'Marketing',
    'Customer behaviour',
    'WhatsApp',
    'AI assistant',
    'AI team',
    'Automation',
  ],
  Accounts: ['Payments', 'Finance', 'Invoices'],
  Insights: ['Geo analytics', 'Performance', 'Audit log'],
  Administration: ['Staff', 'Integrations', 'Database', 'Settings'],
}
export const stages = [
  'Pending',
  'Packing',
  'Shipped',
  'Delivered',
  'Cancelled',
]
export function sample() {
  const customers = [
    'Aanya Shah',
    'Meera Iyer',
    'Tara Patel',
    'Isha Rao',
    'Kavya Singh',
    'Nisha Joshi',
    'Riya Jain',
    'Anika Das',
  ].map((Name, i) => ({
    Name,
    City: [
      'Ahmedabad',
      'Mumbai',
      'Anand',
      'Pune',
      'Delhi',
      'Surat',
      'Jaipur',
      'Kolkata',
    ][i],
    Email: Name.split(' ')[0].toLowerCase() + '@example.test',
  }))
  const Products = [30, 60].map((size, i) => ({
    SKU: 'NV-OVA-' + size,
    Product: 'Ovabloom Inositol Blend',
    Pack: size + ' sachets',
    Price: i ? 1599 : 899,
    Stock: i ? 6 : 42,
    Status: 'Active',
  }))
  const Orders = [3, 2, 4, 2, 3, 1, 2, 3, 1, 1, 2, 1, 2, 1].flatMap(
    (count, day) =>
      Array.from({ length: count }, (_, j) => {
        const i = day * 4 + j,
          p = Products[Number(i % 3 === 0)]
        return {
          Order: 'NV-' + (1086 - i),
          Customer: customers[(day + j) % 8].Name,
          Date: date(-day),
          SKU: p.SKU,
          Total: p.Price,
          Status: stages[Math.min(3, day + j)],
          Payment: i === 0 ? 'Due' : 'Paid',
        }
      }),
  )
  return {
    Products,
    Orders,
    Customers: customers,
    Returns: [
      { Order: 'NV-1074', Reason: 'Damaged carton', Status: 'Requested' },
    ],
    Discounts: [
      { Code: 'BLOOM10', Percent: 10, Expires: date(28), Status: 'Active' },
    ],
    Calendar: [
      {
        Task: 'Restock 60 sachets',
        Date: date(),
        Owner: 'Operations',
        Status: 'Open',
      },
      {
        Task: 'Review homepage banner',
        Date: date(2),
        Owner: 'Design',
        Status: 'Open',
      },
    ],
    Marketing: [
      {
        Campaign: 'A fresh start',
        Channel: 'Email',
        Date: date(5),
        Status: 'Draft',
      },
    ],
    'Store editor': [
      {
        Section: 'Home hero',
        Heading: 'Wellness, at your pace',
        Copy: 'Explore everyday support for your routine.',
        Button: 'Shop Ovabloom',
      },
    ],
    Banners: [
      {
        Title: 'Meet Ovabloom',
        Placement: 'Homepage',
        Status: 'Active',
        Image: '',
      },
    ],
    'Site images': [
      { Title: 'Brand identity', Placement: 'Header', Image: '' },
    ],
    'Photo library': [
      { Title: 'Nutrivixa Healthcare', Collection: 'Brand', Image: '' },
    ],
    WhatsApp: [
      {
        Template: 'Order update',
        Message: 'Your Nutrivixa order is packed and ready for dispatch.',
        Status: 'Draft',
      },
    ],
    'AI team': [
      {
        Role: 'Content editor',
        Brief: 'Prepare product descriptions for review.',
        Status: 'Paused',
      },
    ],
    Automation: [
      {
        Rule: 'Reorder reminder',
        Trigger: 'Low stock',
        Action: 'Create a restock task',
        Status: 'Paused',
      },
    ],
    Finance: [{ Expense: 'Packaging', Date: date(-1), Amount: 480 }],
    Staff: [{ Name: 'Aanya Shah', Role: 'Manager', Status: 'Active' }],
    Settings: [
      {
        Store: 'Nutrivixa Healthcare',
        Email: 'hello@example.test',
        Threshold: 10,
      },
    ],
    'Audit log': [
      { Activity: 'Sample store created', Time: new Date().toLocaleString() },
    ],
  }
}
export const options = {
  Orders: { Status: stages, Payment: ['Due', 'Paid', 'Refunded'] },
  Returns: { Status: ['Requested', 'Approved', 'Declined', 'Completed'] },
  Products: { Status: ['Active', 'Draft', 'Archived'] },
  Staff: {
    Role: ['Manager', 'Editor', 'Support'],
    Status: ['Active', 'Inactive'],
  },
  Calendar: { Status: ['Open', 'Done'] },
  Marketing: {
    Channel: ['Email', 'WhatsApp', 'Instagram'],
    Status: ['Draft', 'Planned'],
  },
  Automation: {
    Trigger: ['Low stock', 'Pending orders'],
    Action: ['Create a restock task', 'Review orders'],
  },
}
export function insights(db) {
  const valid = db.Orders.filter(
    (o) => o.Status !== 'Cancelled' && o.Payment !== 'Refunded',
  )
  const paid = valid.filter((o) => o.Payment === 'Paid')
  const revenue = (list) => list.reduce((sum, o) => sum + o.Total, 0)
  const stock = db.Products.filter(
    (p) => p.Stock <= db.Settings[0].Threshold && p.Status === 'Active',
  )
  const open = db.Orders.filter((o) =>
    ['Pending', 'Packing'].includes(o.Status),
  )
  return { valid, paid, revenue, stock, open }
}
