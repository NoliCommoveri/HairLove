# Design questions for Jen

Differences the side-by-side check (`tools/side-by-side.cjs`) found that weren't fixed, each waiting for Jen's answer.

1. **Text size.** The guide's text works out to about 11 px on a 390 px phone (body, checklist, appointment time). The prototype uses 15–19 px so it can be read without zooming and passes §18.6, which makes screens taller than the images (S09 is two columns but longer). Keep the larger text, or match the images more closely?
2. **S08 field icons.** The guide shows a calendar or clock icon to the left of the date and time fields, and icons inside the Service and Hair Source selects. The build has the label inside the box but no icon. Add them?
3. **S08 Deposit.** The guide's Paid / Pending / Not Paid choice is replaced by what was recorded plus **Record deposit**, as the design notes say. Listed here only because it's a visible difference.
4. **S09 Appointment Time.** Labels sit above their values (Scheduled, Actual Start, Actual End) because the right column is too narrow at the larger text size.
5. **S02 status pill.** It sits under the client's name rather than beside it, so the name isn't squeezed at 320–390 px.
