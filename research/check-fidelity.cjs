// Each entry is an isolated synthetic sentence pair for development, not a validation report.
const assert=require('node:assert/strict');
for(const n of ['engine','editor','revision'])require('../docs/'+n);
const invalid=[
 ['The supplier takes an average of five days to deliver orders.','The supplier takes five days to deliver orders.'],
 ['The median fee was $90 last year.','Last year the average fee was $90.'],
 ['The remaining delays involved staff absences or repairs.','Repairs or staff absences caused the remaining delays.'],
 ['The number of reservations rose by 15% in December.','In December, the number of reservations fell by 15%.'],
 ['The board will decide after six days.','After six months, the board will decide.'],
 ['Orders rose five percentage points this quarter.','This quarter orders rose five percent.'],
 ['The trial covered eleven rooms and eight groups.','The trial covered eleven groups and eight rooms.'],
 ['We allocated fifteen kilowatt-hours per week.','We allocated fifteen kilowatts per week.'],
 ['The workshop received almost 45 units.','The workshop received 45 units.'],
 ['The office estimates that rent will rise this year.','Rent will rise this year.'],
 ['The warehouse often sends the samples on Thursday.','The warehouse sends the samples on Thursday.'],
 ['The supplier ships orders before the team confirms payment.','The supplier ships orders after the team confirms payment.'],
 ['The coalition must report within six weeks.','The coalition must report after six weeks.'],
 ['The algorithm selects suppliers using historical prices.','Historical prices determine which suppliers are selected.'],
 ['The old unit needs 38 kWh during a shift.','During a shift, the old unit needs 38 kW.'],
 ['The laboratory budgets $400 per week.','The laboratory budgets $400 per month.'],
 ['The staff will issue seven tickets.','The staff will issue seven refunds.'],
 ['The vendor could return the deposit if payment clears.','The vendor will return the deposit if payment clears.'],
 ['Management expects a return of 8% in 2027.','Management expects a return of 9% in 2027.'],
 ['Delivery allows customers to inspect the furniture.','Inspecting the furniture allows customers to arrange delivery.']
];
const valid=[
 ['The accountant often reviews the collection records.','The accountant frequently reviews the collection records.'],
 ['The number of reservations increased by 15% in December.','In December, the number of reservations rose by 15%.'],
 ['The manager reviewed the figures last month.','Last month, the manager reviewed the figures.'],
 ['The supplier quoted $480 for storage and delivery.','For storage and delivery, the supplier quoted $480.'],
 ['The manager will review the figures after six weeks.','After six weeks, the manager will examine the figures.'],
 ['The members will pay $65 a week for storage.','The members will pay $65 per week for storage.'],
 ['The staff will review the invoices before the meeting.','Before the meeting, the staff will review the invoices.'],
 ['The clinic recorded twelve appointments last week.','Last week, the clinic recorded twelve appointments.'],
 ['The agency may need four more drivers.','The agency may require four more drivers.'],
 ['The board will review the budget on Monday.','On Monday, the board will review the budget.']
];

for(const [a,b] of invalid)assert(Revision.review(a,b).length,'Missed a changed claim: '+b);
for(const [a,b] of valid)assert.deepEqual(Revision.review(a,b),[],b);
console.log('Fidelity fixtures: '+invalid.length+' flawed changes flagged, '+valid.length+' valid changes accepted.');
