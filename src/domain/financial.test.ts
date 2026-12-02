import { describe, expect, test } from 'vitest'
import { dashboardFinancialSummary } from './financial'
import { createAppointment, createPayment } from '../infrastructure/db/factories'

describe('resumo financeiro do dashboard', () => {
  test('divide recebimentos do mês e valores em aberto por tipo de caso', () => {
    const now = new Date('2026-12-02T12:00:00.000Z')
    const inluto = createAppointment({ patientId: 'patient-inluto', startsAt: '2026-12-01T10:00:00.000Z', durationMinutes: 50, modality: 'online', status: 'scheduled', agreedPriceCents: 8000, psychologistCommissionBps: 7000, clinicCommissionBps: 3000 })
    const privateCase = createAppointment({ patientId: 'patient-private', startsAt: '2026-12-01T11:00:00.000Z', durationMinutes: 50, modality: 'online', status: 'scheduled', agreedPriceCents: 6000, psychologistCommissionBps: 7000, clinicCommissionBps: 3000 })
    const cancelled = createAppointment({ patientId: 'patient-inluto', startsAt: '2026-12-01T12:00:00.000Z', durationMinutes: 50, modality: 'online', status: 'cancelled', agreedPriceCents: 1000, psychologistCommissionBps: 7000, clinicCommissionBps: 3000 })
    const payments = [
      createPayment({ appointmentId: inluto.id, amountCents: 2000, paidAt: '2026-12-01T10:30:00.000Z', paymentMethodId: 'method-1' }),
      createPayment({ appointmentId: inluto.id, amountCents: 1000, paidAt: '2026-11-30T10:30:00.000Z', paymentMethodId: 'method-1' }),
      createPayment({ appointmentId: privateCase.id, amountCents: 1500, paidAt: '2026-12-01T11:30:00.000Z', paymentMethodId: 'method-1' }),
      createPayment({ appointmentId: cancelled.id, amountCents: 400, paidAt: '2026-12-01T12:30:00.000Z', paymentMethodId: 'method-1' }),
      createPayment({ appointmentId: 'missing-appointment', amountCents: 500, paidAt: '2026-12-01T13:30:00.000Z', paymentMethodId: 'method-1' }),
    ]

    expect(dashboardFinancialSummary([inluto, privateCase, cancelled], payments, {
      [inluto.patientId]: 'inluto',
      [privateCase.patientId]: 'private',
    }, now)).toEqual({
      received: { totalCents: 4400, inlutoCents: 2400, privateCents: 2000 },
      outstanding: { totalCents: 9500, inlutoCents: 5000, privateCents: 4500 },
    })
  })
})
