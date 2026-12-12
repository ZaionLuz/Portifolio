var e=`// Valores monetários em CENTAVOS (Int). Campos "enum" são String para manter
// compatibilidade SQLite <-> PostgreSQL (valores válidos em packages/shared).
// Campos *Json guardam JSON serializado (trocar por Json ao migrar p/ Postgres).
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

model User {
  id           Int      @id @default(autoincrement())
  name         String
  username     String?  @unique
  pinHash      String?
  passwordHash String?
  role         String // GARCOM | CAIXA | COZINHA | GERENTE | ADMIN
  active       Boolean  @default(true)
  createdAt    DateTime @default(now())
  orders       Order[]  @relation("waiter")
}

model Setting {
  key   String @id
  value String // JSON
}

model Area {
  id     Int     @id @default(autoincrement())
  name   String
  order  Int     @default(0)
  tables Table[]
}

model Table {
  id           Int           @id @default(autoincrement())
  number       Int           @unique
  areaId       Int
  area         Area          @relation(fields: [areaId], references: [id])
  shape        String        @default("square") // round | square | rect
  x            Int           @default(0)
  y            Int           @default(0)
  seats        Int           @default(4)
  mergedIntoId Int?
  callingBill  Boolean       @default(false)
  orders       Order[]
  reservations Reservation[]
}

model ProductionSector {
  id       Int         @id @default(autoincrement())
  name     String
  icon     String      @default("🔥")
  printer  String?
  products Product[]
  tickets  Ticket[]
  items    OrderItem[]
}

model Category {
  id       Int       @id @default(autoincrement())
  name     String    @unique
  icon     String    @default("🍽️")
  order    Int       @default(0)
  products Product[]
}

model Product {
  id          Int              @id @default(autoincrement())
  name        String
  description String           @default("")
  price       Int
  photoUrl    String?
  categoryId  Int
  category    Category         @relation(fields: [categoryId], references: [id])
  sectorId    Int
  sector      ProductionSector @relation(fields: [sectorId], references: [id])
  active      Boolean          @default(true)
  featured    Boolean          @default(false)
  trackStock  Boolean          @default(false)
  stock       Int              @default(0)
  minStock    Int              @default(0)
  recipe      String           @default("") // ficha técnica
  variantsJson String          @default("[]") // [{name, choices:[{name, priceDelta}]}]
  addonsJson  String           @default("[]") // [{name, price}]
  items       OrderItem[]
}

model Order {
  id           Int         @id @default(autoincrement())
  type         String      @default("MESA") // MESA | BALCAO | RETIRADA | DELIVERY
  tableId      Int?
  table        Table?      @relation(fields: [tableId], references: [id])
  customerName String?
  people       Int         @default(1)
  waiterId     Int
  waiter       User        @relation("waiter", fields: [waiterId], references: [id])
  status       String      @default("OPEN") // OPEN | CLOSED | CANCELED
  openedAt     DateTime    @default(now())
  closedAt     DateTime?
  serviceRate  Int         @default(1000) // basis points: 1000 = 10%
  discountType String? // VALUE | PERCENT
  discountValue Int        @default(0) // centavos ou basis points
  couvert      Int         @default(0) // por pessoa, centavos
  subtotal     Int         @default(0)
  total        Int         @default(0)
  cashSessionId Int?
  items        OrderItem[]
  tickets      Ticket[]
  payments     Payment[]
  fiscal       FiscalDocument?
}

model Ticket {
  id          Int              @id @default(autoincrement())
  orderId     Int
  order       Order            @relation(fields: [orderId], references: [id])
  sectorId    Int
  sector      ProductionSector @relation(fields: [sectorId], references: [id])
  status      String           @default("NEW") // NEW | PREPARING | READY | DELIVERED
  createdAt   DateTime         @default(now())
  startedAt   DateTime?
  readyAt     DateTime?
  deliveredAt DateTime?
  items       OrderItem[]
}

model OrderItem {
  id          Int              @id @default(autoincrement())
  orderId     Int
  order       Order            @relation(fields: [orderId], references: [id])
  productId   Int
  product     Product          @relation(fields: [productId], references: [id])
  sectorId    Int
  sector      ProductionSector @relation(fields: [sectorId], references: [id])
  ticketId    Int?
  ticket      Ticket?          @relation(fields: [ticketId], references: [id])
  name        String
  unitPrice   Int
  qty         Int
  notes       String           @default("")
  optionsJson String           @default("[]") // [{label, priceDelta}]
  status      String           @default("PENDING") // PENDING | SENT | CANCELED
  createdAt   DateTime         @default(now())
  cancelReason String?
}

model Payment {
  id            Int      @id @default(autoincrement())
  orderId       Int
  order         Order    @relation(fields: [orderId], references: [id])
  method        String // DINHEIRO | PIX | CREDITO | DEBITO | VR
  amount        Int
  received      Int      @default(0)
  change        Int      @default(0)
  cashSessionId Int?
  refunded      Boolean  @default(false)
  createdAt     DateTime @default(now())
}

model CashSession {
  id             Int            @id @default(autoincrement())
  openedById     Int
  openedAt       DateTime       @default(now())
  openingAmount  Int
  closedById     Int?
  closedAt       DateTime?
  countedJson    String? // {DINHEIRO: n, PIX: n, ...}
  expectedJson   String?
  notes          String?
  movements      CashMovement[]
}

model CashMovement {
  id        Int         @id @default(autoincrement())
  sessionId Int
  session   CashSession @relation(fields: [sessionId], references: [id])
  type      String // SANGRIA | SUPRIMENTO
  amount    Int
  reason    String
  userId    Int
  createdAt DateTime    @default(now())
}

model Reservation {
  id        Int      @id @default(autoincrement())
  tableId   Int?
  table     Table?   @relation(fields: [tableId], references: [id])
  name      String
  phone     String
  people    Int
  date      DateTime
  status    String   @default("CONFIRMED") // CONFIRMED | SEATED | CANCELED | NO_SHOW
  notes     String   @default("")
  createdAt DateTime @default(now())
}

model AuditLog {
  id             Int      @id @default(autoincrement())
  userId         Int?
  userName       String?
  action         String
  entity         String
  entityId       Int?
  details        String   @default("{}")
  authorizedById Int?
  authorizedBy   String?
  createdAt      DateTime @default(now())
}

// Estrutura preparada para NFC-e (sem integração ativa)
model FiscalDocument {
  id        Int      @id @default(autoincrement())
  orderId   Int      @unique
  order     Order    @relation(fields: [orderId], references: [id])
  model     String   @default("65")
  series    Int      @default(1)
  number    Int?
  status    String   @default("PENDENTE") // PENDENTE | AUTORIZADA | REJEITADA | CANCELADA
  accessKey String?
  xml       String?
  createdAt DateTime @default(now())
}
`,t=new Set([`Int`,`String`,`Boolean`,`DateTime`,`Float`,`Json`]),n={};for(let r of e.matchAll(/model (\w+) \{([\s\S]*?)\n\}/g)){let e={name:r[1],key:r[1][0].toLowerCase()+r[1].slice(1),fields:{},idField:`id`};for(let n of r[2].split(`
`)){let r=n.replace(/\/\/.*$/,``).trim(),i=r.match(/^(\w+)\s+(\w+)(\[\])?(\?)?(.*)$/);if(!i||r.startsWith(`@@`))continue;let a={name:i[1],type:i[2],list:!!i[3],optional:!!i[4]},o=i[5].match(/@default\(((?:[^()]|\([^)]*\))*)\)/);o&&(a.def=o[1]),/@id\b/.test(i[5])&&(a.id=!0,e.idField=a.name),/@unique\b/.test(i[5])&&(a.unique=!0);let s=i[5].match(/@relation\((?:"[^"]*",\s*)?fields:\s*\[(\w+)\],\s*references:\s*\[(\w+)\]/);t.has(a.type)||(a.rel=s?{kind:`one`,target:a.type,local:s[1],foreign:s[2]}:{kind:a.list?`many`:`one`,target:a.type}),e.fields[a.name]=a}n[r[1]]=e}for(let e of Object.values(n))for(let t of Object.values(e.fields)){if(!t.rel||t.rel.local)continue;let r=Object.values(n[t.rel.target].fields).find(t=>t.rel?.local&&t.type===e.name);r&&(t.rel.foreign=r.rel.local,t.rel.local=void 0,t.rel.fk=r.rel.local)}var r=`rota304.demo.db`,i={tables:{},seq:{}},a=(e,t)=>t&&typeof t==`object`&&`$d`in t?new Date(t.$d):t,o=e=>JSON.stringify(e,function(e,t){let n=this[e];return n instanceof Date?{$d:n.getTime()}:t});function s(){try{let e=localStorage.getItem(r);if(e)return i=JSON.parse(e,a),!0}catch{}return!1}var c;function l(e=!1){clearTimeout(c);let t=()=>{try{localStorage.setItem(r,o(i))}catch{}};e?t():c=setTimeout(t,150)}function u(){i={tables:{},seq:{}},localStorage.removeItem(r)}var d=e=>i.tables[e]??=[],f=e=>e instanceof Date?e.getTime():e;function p(e,t){if(typeof t!=`object`||!t||t instanceof Date)return f(e)===f(t)||t===null&&e==null;for(let[n,r]of Object.entries(t)){if(r===void 0)continue;let t=f(e),i=f(r);if(n===`equals`&&!(t===i||r===null&&e==null)||n===`in`&&!r.map(f).includes(t)||n===`notIn`&&r.map(f).includes(t)||n===`lt`&&!(e!=null&&t<i)||n===`lte`&&!(e!=null&&t<=i)||n===`gt`&&!(e!=null&&t>i)||n===`gte`&&!(e!=null&&t>=i)||n===`not`&&p(e,r)||n===`contains`&&!String(e??``).toLowerCase().includes(String(r).toLowerCase())||n===`startsWith`&&!String(e??``).toLowerCase().startsWith(String(r).toLowerCase()))return!1}return!0}function m(e,t,n){let r=n.rel;if(r.local)return d(r.target).find(e=>e[r.foreign]===t[r.local])??null;let i=r.fk,a=d(r.target).filter(n=>n[i]===t[e.idField]);return r.kind===`many`?a:a[0]??null}function h(e,t,r){if(!r)return!0;for(let[i,a]of Object.entries(r)){if(a===void 0)continue;if(i===`AND`){if(![].concat(a).every(n=>h(e,t,n)))return!1;continue}if(i===`OR`){if(!a.some(n=>h(e,t,n)))return!1;continue}if(i===`NOT`){if([].concat(a).some(n=>h(e,t,n)))return!1;continue}let r=e.fields[i];if(r?.rel){let i=n[r.rel.target],o=m(e,t,r);if(Array.isArray(o)){let e=a;if(e.some&&!o.some(t=>h(i,t,e.some))||e.every&&!o.every(t=>h(i,t,e.every))||e.none&&o.some(t=>h(i,t,e.none)))return!1}else{let e=a;if(e===null){if(o)return!1;continue}let t=e.is===void 0?e.isNot===void 0?e:null:e.is;if(e.isNot!==void 0){if(o&&h(i,o,e.isNot))return!1;continue}if(t===null?o:!o||!h(i,o,t))return!1}}else if(!p(t[i],a))return!1}return!0}function g(e,t){let n=[].concat(t??[]).flatMap(e=>Object.entries(e));return n.length?e.slice().sort((e,t)=>{for(let[r,i]of n){let n=typeof i==`object`?i.sort:i,a=f(e[r]),o=f(t[r]);if(a!==o)return a==null?1:o==null?-1:(a<o?-1:1)*(n===`desc`?-1:1)}return 0}):e}function _(e,t,n={}){let{select:r,include:i}=n,a={};if(r){for(let[n,i]of Object.entries(r)){if(!i)continue;if(n===`_count`){a._count=v(e,t,i.select);continue}let r=e.fields[n];a[n]=r?.rel?y(e,t,r,i):t[n]}return a}for(let n of Object.values(e.fields))n.rel||(a[n.name]=t[n.name]instanceof Date?new Date(t[n.name]):t[n.name]);for(let[n,r]of Object.entries(i??{}))r&&(n===`_count`?a._count=v(e,t,r.select):a[n]=y(e,t,e.fields[n],r));return a}function v(e,t,n){let r={};for(let i of Object.keys(n??{}))r[i]=m(e,t,e.fields[i]).length;return r}function y(e,t,r,i){let a=n[r.rel.target],o=m(e,t,r),s=i===!0?{}:i;if(Array.isArray(o)){let e=o.filter(e=>h(a,e,s.where));return e=g(e,s.orderBy),s.skip&&(e=e.slice(s.skip)),s.take!==void 0&&(e=e.slice(0,s.take)),e.map(e=>_(a,e,s))}return o?_(a,o,s):null}function b(e,t={}){let n=d(e.name).filter(n=>h(e,n,t.where));if(n=g(n,t.orderBy),t.distinct){let e=new Set,r=[].concat(t.distinct);n=n.filter(t=>{let n=r.map(e=>f(t[e])).join(`|`);return!e.has(n)&&(e.add(n),!0)})}return t.skip&&(n=n.slice(t.skip)),t.take!==void 0&&(n=t.take<0?n.slice(t.take):n.slice(0,t.take)),n}var x=class extends Error{code;constructor(e,t){super(t),this.code=e}};function S(e,t){let n={};for(let r of Object.values(e.fields))r.rel||(t[r.name]===void 0?r.def===`autoincrement()`?n[r.name]=i.seq[e.name]=(i.seq[e.name]??0)+1:r.def===`now()`?n[r.name]=new Date:r.def===void 0?n[r.name]=null:n[r.name]=r.type===`Int`||r.type===`Float`?Number(r.def):r.type===`Boolean`?r.def===`true`:r.def.replace(/^"|"$/g,``):n[r.name]=t[r.name]);return typeof n[e.idField]==`number`&&(i.seq[e.name]=Math.max(i.seq[e.name]??0,n[e.idField])),n}function C(e,t,n){for(let r of Object.values(e.fields))if((r.unique||r.id)&&t[r.name]!=null&&d(e.name).some(e=>e!==n&&f(e[r.name])===f(t[r.name])))throw new x(`P2002`,`Unique constraint failed on the fields: (\`${r.name}\`)`)}function w(e,t,n){let r={...t};for(let[i,a]of Object.entries(n))a===void 0||e.fields[i]?.rel||(r[i]=a&&typeof a==`object`&&!(a instanceof Date)?`increment`in a?(t[i]??0)+a.increment:`decrement`in a?(t[i]??0)-a.decrement:`multiply`in a?(t[i]??0)*a.multiply:`set`in a?a.set:a:a);return C(e,r,t),Object.assign(t,r),t}var T=null,E=()=>{l(),T?.()};function D(e){let t=t=>b(e,t)[0],n=()=>new x(`P2025`,`No ${e.name} found`);return{findMany:async(t={})=>b(e,t).map(n=>_(e,n,t)),findFirst:async(n={})=>{let r=t(n);return r?_(e,r,n):null},findUnique:async(n={})=>{let r=t(n);return r?_(e,r,n):null},findFirstOrThrow:async(r={})=>{let i=t(r);if(!i)throw n();return _(e,i,r)},findUniqueOrThrow:async(r={})=>{let i=t(r);if(!i)throw n();return _(e,i,r)},count:async(t={})=>b(e,t).length,create:async t=>{let n=S(e,t.data);return C(e,n),d(e.name).push(n),E(),_(e,n,t)},createMany:async t=>{for(let n of[].concat(t.data)){let t=S(e,n);C(e,t),d(e.name).push(t)}return E(),{count:[].concat(t.data).length}},update:async r=>{let i=t({where:r.where});if(!i)throw n();return w(e,i,r.data),E(),_(e,i,r)},updateMany:async t=>{let n=b(e,{where:t.where});return n.forEach(n=>w(e,n,t.data)),E(),{count:n.length}},upsert:async n=>{let r=t({where:n.where});return r?w(e,r,n.update):d(e.name).push(S(e,n.create)),E(),_(e,r??t({where:n.where}),n)},delete:async r=>{let a=t({where:r.where});if(!a)throw n();return i.tables[e.name]=d(e.name).filter(e=>e!==a),E(),_(e,a,r)},deleteMany:async(t={})=>{let n=new Set(b(e,t));return i.tables[e.name]=d(e.name).filter(e=>!n.has(e)),E(),{count:n.size}},aggregate:async(t={})=>{let n=b(e,t),r={};for(let e of[`_sum`,`_avg`,`_min`,`_max`])if(t[e]){r[e]={};for(let i of Object.keys(t[e])){let t=n.map(e=>e[i]).filter(e=>e!=null);r[e][i]=t.length?e===`_sum`?t.reduce((e,t)=>e+t,0):e===`_avg`?t.reduce((e,t)=>e+t,0)/t.length:e===`_min`?Math.min(...t):Math.max(...t):null}}return t._count&&(r._count=n.length),r}}}var O=class{constructor(){for(let e of Object.values(n))this[e.key]=D(e)}async $connect(){}async $disconnect(){}async $executeRawUnsafe(){throw new x(`DEMO`,`Indisponível no modo demo`)}async $queryRawUnsafe(){throw new x(`DEMO`,`Indisponível no modo demo`)}async $transaction(e){let t=JSON.stringify(i,function(e,t){let n=this[e];return n instanceof Date?{$d:n.getTime()}:t});try{return Array.isArray(e)?await Promise.all(e):await e(this)}catch(e){throw i=JSON.parse(t,a),e}}};export{l as i,s as n,u as r,O as t};