import type { Appointment, AppointmentPaymentSummary, CaseType, Payment } from './models'

export function paymentSummary(agreedPriceCents: number, paymentCents: number[]): AppointmentPaymentSummary {
  const receivedCents = paymentCents.reduce((total, amount) => total + amount, 0)
  const outstandingCents = Math.max(0, agreedPriceCents - receivedCents)
  return { receivedCents, outstandingCents, status: receivedCents === 0 ? 'unpaid' : receivedCents < agreedPriceCents ? 'partial' : receivedCents === agreedPriceCents ? 'paid' : 'overpaid' }
}

export interface CaseAmounts { totalCents: number; inlutoCents: number; privateCents: number }
export interface DashboardFinancialSummary { received: CaseAmounts; outstanding: CaseAmounts }

function addAmount(amounts: CaseAmounts, caseType: CaseType | undefined, amountCents: number): void {
  amounts.totalCents += amountCents
  if (caseType === 'inluto') amounts.inlutoCents += amountCents
  else amounts.privateCents += amountCents
}

export function dashboardFinancialSummary(appointments: Appointment[], payments: Payment[], patientCaseTypes: Record<string, CaseType | undefined>, now = new Date()): DashboardFinancialSummary {
  const received: CaseAmounts = { totalCents: 0, inlutoCents: 0, privateCents: 0 }
  const outstanding: CaseAmounts = { totalCents: 0, inlutoCents: 0, privateCents: 0 }
  const appointmentsById = new Map(appointments.map(appointment => [appointment.id, appointment]))
  const paymentsByAppointment = new Map<string, number[]>()

  for (const payment of payments) {
    const paidAt = new Date(payment.paidAt)
    if (paidAt.getMonth() === now.getMonth() && paidAt.getFullYear() === now.getFullYear()) {
      const appointment = appointmentsById.get(payment.appointmentId)
      addAmount(received, appointment ? patientCaseTypes[appointment.patientId] : undefined, payment.amountCents)
    }
    const appointmentPayments = paymentsByAppointment.get(payment.appointmentId) ?? []
    appointmentPayments.push(payment.amountCents)
    paymentsByAppointment.set(payment.appointmentId, appointmentPayments)
  }

  for (const appointment of appointments) {
    if (appointment.status === 'cancelled' || appointment.status === 'no_show') continue
    const summary = paymentSummary(appointment.agreedPriceCents, paymentsByAppointment.get(appointment.id) ?? [])
    addAmount(outstanding, patientCaseTypes[appointment.patientId], summary.outstandingCents)
  }

  return { received, outstanding }
}
