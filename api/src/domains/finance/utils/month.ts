const padTwoDigits = (value: number): string => String(value).padStart(2, '0')

export const MonthKeyRegex = /^\d{4}-\d{2}$/

export const DateKeyRegex = /^\d{4}-\d{2}-\d{2}$/

export const toMonthKey = (dateKey: string): string => dateKey.slice(0, 7)

export const shiftMonthKey = (monthKey: string, offset: number): string => {
  const [year, month] = monthKey.split('-').map(Number)
  const totalMonths = year * 12 + (month - 1) + offset
  return `${Math.floor(totalMonths / 12)}-${padTwoDigits((totalMonths % 12) + 1)}`
}

export const getDaysInMonth = (monthKey: string): number => {
  const [year, month] = monthKey.split('-').map(Number)
  return new Date(year, month, 0).getDate()
}

export const buildDateInMonth = (monthKey: string, day: number): string => {
  return `${monthKey}-${padTwoDigits(Math.min(day, getDaysInMonth(monthKey)))}`
}

export const addMonthsToDateKey = (dateKey: string, months: number): string => {
  const day = Number(dateKey.slice(8, 10))
  return buildDateInMonth(shiftMonthKey(toMonthKey(dateKey), months), day)
}

export const getMonthRange = (monthKey: string): { startDate: string, endDate: string } => {
  return { startDate: `${monthKey}-01`, endDate: buildDateInMonth(monthKey, 31) }
}

export const computeInvoiceMonth = (dateKey: string, closingDay: number): string => {
  const monthKey = toMonthKey(dateKey)
  const day = Number(dateKey.slice(8, 10))
  const effectiveClosingDay = Math.min(closingDay, getDaysInMonth(monthKey))
  return day >= effectiveClosingDay ? shiftMonthKey(monthKey, 1) : monthKey
}

export const getInvoiceDates = (invoiceMonth: string, closingDay: number, dueDay: number): { closingDate: string, dueDate: string } => {
  const dueMonth = dueDay > closingDay ? invoiceMonth : shiftMonthKey(invoiceMonth, 1)
  return {
    closingDate: buildDateInMonth(invoiceMonth, closingDay),
    dueDate: buildDateInMonth(dueMonth, dueDay)
  }
}
