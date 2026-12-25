/**
 * Database of the app: everything lives on the phone.
 * Rows are kept in memory and every change is written as one atomic batch before it becomes visible.
 */
export interface Change { collection: string; id: string; json: string | null }

export interface Storage {
  load(): Promise<{ collection: string; id: string; json: string }[]>
  /** All or nothing. */
  write(changes: Change[]): Promise<void>
}

export interface Account { id: string; accountTypeCode: string; institutionId: string; name: string; initialBalance: number; createdAt: string }
export interface Category { id: string; categoryGroupId: string; name: string; colorHex: string; iconName: string }
export interface Merchant { id: string; name: string; defaultCategoryId: string | null }
export interface Period { id: string; year: number; month: number; dailyMaxWorkMinutes: number }
export interface Income { id: string; periodId: string; accountId: string; sourceName: string; expectedAmount: number; expectedDay: number; isConfirmed: boolean }
export interface Budget { id: string; periodId: string; categoryId: string; limit: number; alertThresholdPercent: number }
export interface Reallocation { id: string; periodId: string; fromBudgetId: string; toBudgetId: string; amount: number; reason: string; at: string }
export interface Snapshot { id: string; periodId: string; date: string; limit: number; spent: number; committed: number }
export interface Transaction {
  id: string; periodId: string; accountId: string; merchantId: string | null; description: string; amount: number; isInflow: boolean; occurredAt: string
  splits: { categoryId: string; amount: number }[]; installmentId: string | null; goalId: string | null
  /** Filed from a receipt. Only what it said is kept, never the picture. */
  receipt?: { recipient: string; reason: string | null }
  /** The monthly expense this one paid. */
  fixedExpenseId?: string | null
}
/** Rent, internet… It is set aside every month until a movement pays it. `skipped` lists the months ("2026-12") that need no payment. */
export interface FixedExpense { id: string; name: string; amount: number; dueDay: number; categoryId: string; skipped: string[]; createdAt: string }
/** Money the user lent. It has nothing to do with the envelopes. */
export interface Loan { id: string; person: string; amount: number; reason: string | null; lentOn: string; dueDate: string | null; createdAt: string; payments: { id: string; amount: number; on: string }[] }
export interface Capture { id: string; eventId: string; institutionId: string; text: string; amount: number; merchantName: string; capturedAt: string; transactionId: string | null }
export interface CardProfile { financialAccountId: string; creditLimit: number; billingCutoffDay: number; paymentDueDay: number }
export interface Installment { id: string; installmentNumber: number; dueDate: string; principalPortion: number; interestPortion: number; isPaid: boolean }
export interface Debt { id: string; typeCode: string; creditorName: string; principalAmount: number; interestRateMonthly: number; isSettled: boolean; installments: Installment[]; card: CardProfile | null }
export interface Goal {
  id: string; accountId: string; itemName: string; totalTargetCost: number; desiredPurchaseDate: string; priorityOrder: number; isAchieved: boolean; createdAt: string
  milestones: { id: string; name: string; targetAmount: number; reachedAt: string | null }[]
}
export interface Activity {
  id: string; title: string; notes: string; minutes: number; load: number; isCompleted: boolean; createdAt: string
  schedule: { monday: string; dayOfWeek: number; order: number; startTime: string | null } | null
  cost: { categoryId: string; amount: number; installmentId: string | null; transactionId: string | null } | null
}
export interface Notice { id: string; type: string; title: string; message: string; createdAt: string }

export interface Schema {
  accounts: Account; categories: Category; merchants: Merchant; periods: Period; incomes: Income; budgets: Budget; reallocations: Reallocation
  snapshots: Snapshot; transactions: Transaction; captures: Capture; debts: Debt; goals: Goal; activities: Activity; notices: Notice
  fixedExpenses: FixedExpense; loans: Loan
}
export const COLLECTIONS = [
  'accounts', 'categories', 'merchants', 'periods', 'incomes', 'budgets', 'reallocations', 'snapshots', 'transactions', 'captures', 'debts', 'goals', 'activities', 'notices',
  'fixedExpenses', 'loans',
] as const satisfies (keyof Schema)[]

type Name = keyof Schema
type Tables = { [K in Name]: Map<string, Schema[K]> }

export interface LocalEvent { name: 'BudgetThresholdAlert' | 'MobilePaymentCaptured'; payload: unknown }

/** One unit of work. Rows returned are the stored ones: never mutate them, `put` a copy. */
export class Tx {
  readonly changes = new Map<string, { collection: Name; id: string; row: unknown }>()
  readonly events: LocalEvent[] = []

  readonly now: Date
  private readonly tables: Tables

  constructor(tables: Tables, now: Date) {
    this.tables = tables
    this.now = now
  }

  get<K extends Name>(name: K, id: string | null | undefined): Schema[K] | undefined {
    if (!id) return undefined
    const change = this.changes.get(`${name}/${id}`)
    return change ? (change.row as Schema[K] | undefined) : this.tables[name].get(id)
  }

  list<K extends Name>(name: K, where: (row: Schema[K]) => boolean = () => true): Schema[K][] {
    const rows: Schema[K][] = []
    for (const [id, row] of this.tables[name]) if (!this.changes.has(`${name}/${id}`) && where(row)) rows.push(row)
    for (const c of this.changes.values()) if (c.collection === name && c.row && where(c.row as Schema[K])) rows.push(c.row as Schema[K])
    return rows
  }

  put<K extends Name>(name: K, row: Schema[K]): Schema[K] {
    this.changes.set(`${name}/${row.id}`, { collection: name, id: row.id, row })
    return row
  }

  remove(name: Name, id: string) { this.changes.set(`${name}/${id}`, { collection: name, id, row: undefined }) }
  emit(name: LocalEvent['name'], payload: unknown) { this.events.push({ name, payload }) }
}

const emptyTables = () => Object.fromEntries(COLLECTIONS.map((c) => [c, new Map()])) as unknown as Tables
const isName = (name: string): name is Name => (COLLECTIONS as readonly string[]).includes(name)

export class Db {
  private queue: Promise<unknown> = Promise.resolve()

  private readonly storage: Storage
  private readonly tables: Tables
  private readonly clock: () => Date

  private constructor(storage: Storage, tables: Tables, clock: () => Date) {
    this.storage = storage
    this.tables = tables
    this.clock = clock
  }

  static async open(storage: Storage, clock: () => Date = () => new Date()): Promise<Db> {
    const tables = emptyTables()
    for (const { collection, id, json } of await storage.load()) {
      if (isName(collection)) (tables[collection] as Map<string, unknown>).set(id, JSON.parse(json))
    }
    return new Db(storage, tables, clock)
  }

  /** Runs one at a time. If `work` throws or the write fails, nothing changes. */
  run<T>(work: (tx: Tx) => T): Promise<{ result: T; events: LocalEvent[]; changed: boolean }> {
    const next = this.queue.then(async () => {
      const tx = new Tx(this.tables, this.clock())
      const result = work(tx)
      if (tx.changes.size) {
        await this.storage.write([...tx.changes.values()].map((c) => ({ collection: c.collection, id: c.id, json: c.row === undefined ? null : JSON.stringify(c.row) })))
        for (const c of tx.changes.values()) {
          const table = this.tables[c.collection] as Map<string, unknown>
          if (c.row === undefined) table.delete(c.id); else table.set(c.id, c.row)
        }
      }
      return { result, events: tx.events, changed: [...tx.changes.values()].some((c) => c.collection !== 'snapshots') }
    })
    this.queue = next.catch(() => undefined)
    return next
  }

  export(): Record<string, unknown[]> {
    return Object.fromEntries(COLLECTIONS.map((c) => [c, [...this.tables[c].values()]]))
  }

  /** Replaces everything with the contents of a backup. */
  import(data: Record<string, unknown[]>) {
    return this.run((tx) => {
      for (const c of COLLECTIONS) {
        for (const row of tx.list(c)) tx.remove(c, row.id)
        for (const row of data[c] ?? []) tx.put(c, row as never)
      }
    })
  }
}
