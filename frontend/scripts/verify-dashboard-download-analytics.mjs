import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const downloadCode = readFileSync(fileURLToPath(new URL('../src/components/DownloadDataTab.tsx', import.meta.url)), 'utf8');
const staffCode = readFileSync(fileURLToPath(new URL('../src/components/dashboard/StaffPerformanceWidget.tsx', import.meta.url)), 'utf8');
let passed = 0;
const assert = (condition, message) => {
  if (!condition) throw new Error(`FAILED: ${message}`);
  console.log(`PASS: ${message}`);
  passed += 1;
};

assert(downloadCode.includes("'daily' | 'monthly' | 'yearly'"), 'Download reports support daily, monthly, and yearly modes');
assert(downloadCode.includes("setReportMode('yearly')") && downloadCode.includes('Yearly Report'), 'Yearly report control is visible');
assert(downloadCode.includes('Revenue Overview ({filteredData.periodLabel})'), 'Download tab includes a period-aware revenue overview graph');
assert(downloadCode.includes('<StaffPerformanceWidget data={staffPerformanceRows} showViewAll={false} />'), 'Analytics Staff Performance table replaces the old download table');
assert(downloadCode.includes('<CustomerRetentionWidget />'), 'Download tab includes Customer Retention');
assert(downloadCode.includes('<BusinessSummaryWidget />'), 'Download tab includes Business Summary');
assert(downloadCode.includes('Top Performers'), 'Download tab includes period-aware Top Performers');
assert(staffCode.includes('data?: StaffPerformanceRow[]') && staffCode.includes('data ?? calculatedPerformance'), 'Staff Performance widget can reuse filtered download data without changing Analytics');
assert(downloadCode.includes(".gte('expense_month', expensePeriod.start)") && downloadCode.includes(".lte('expense_month', expensePeriod.end)"), 'Yearly expense exports query the complete selected year');

console.log(`Dashboard download analytics verification passed (${passed} assertions).`);
