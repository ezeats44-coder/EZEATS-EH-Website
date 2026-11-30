// Keep original estimates intact. A choice allows a small, fixed overrun.
export const timeChoices=[15,30,60];
export const timeTolerance=3;
export function timeFits(minutes,choice){
 return Number.isFinite(minutes)&&minutes>0&&timeChoices.includes(choice)&&minutes<=choice+timeTolerance;
}
// For any display grouping, choose the nearest supported option that allows this time.
export function representativeTime(minutes){
 if(!Number.isFinite(minutes)||minutes<=0)return null;
 return timeChoices.filter(choice=>timeFits(minutes,choice)).sort((a,b)=>Math.abs(minutes-a)-Math.abs(minutes-b)||a-b)[0]??null;
}
