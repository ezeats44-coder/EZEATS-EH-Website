// Display estimates without changing stored amounts, currencies, or budget filters.
export function priceEstimate(cost){
 if(!cost||typeof cost.amount!=='number'||!Number.isFinite(cost.amount))return null;
 const currency=typeof cost.currency==='string'?cost.currency:'';
 const amount=(currency==='USD'||currency==='CAD')?`$${cost.amount} ${currency}`:`${cost.amount}${currency?' '+currency:''}`;
 const basis=cost.basis==='per-serving'||cost.basis==='per-serving estimate'?'per serving':cost.basis==='total'||cost.basis==='total estimate'?'total':cost.basis||'';
 return `About ${amount}${basis?' '+basis:''}`;
}
