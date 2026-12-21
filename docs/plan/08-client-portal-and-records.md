# 8. Client portal and client records

## 8.1 The client page (`/c/<token>`)
Shown at the access levels in §3.5. A guardian's page covers her and each linked dependent, labeled by person (§3.9):

- upcoming appointments, Add to my calendar, Subscribe to my appointments, Ask to reschedule / Ask to cancel (§6.5), Lock with Face ID;
- past visits, receipts and invoices for what's still owed (§25.4); Book again (prefilled);
- add current-hair photos; requests and her messages;
- dependents.

## 8.2 The stylist's summary per client
Last visit and service, typical return interval, visit count, total spent, balance, next appointment, status, "overdue for a touch-up" (past `rebook_after_days`), and for families, the guardians or children with a combined family balance.

## 8.3 Appointment outcomes kept distinct
Client cancellation, stylist cancellation, client-requested reschedule, stylist-requested reschedule (AppointmentChange), decline before confirmation (BookingRequest), no-show, and completed. Reports, policies (deposit forfeits), history and message templates use these distinctions.

## 8.4 Chemical-service safety panel
- Before any service marked `chemical`, the Appointment screen and the request detail prominently show: chemical history with dates, patch-test status and date, recorded allergies or sensitivities, relevant consultation answers, and her own cautions.
- Missing or outdated items are flagged ("No patch test on record", "Last patch test 14 months ago").
- The app shows information and never judges whether a service is safe.
