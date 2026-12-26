type BillAmounts = { bill_total?: number | null; cash_given?: number | null; change_returned?: number | null };

/**
 * Works out what a bill cost, even if the cash handed over was read as the total.
 * @param amounts the amounts read off the bill, in rupees
 * @returns the cost in rupees, or 0 when there is no total
 */
export function costOf({ bill_total: total, cash_given: given, change_returned: change }: BillAmounts): number {
  return total && change && total === given ? total - change : total ?? 0;
}
