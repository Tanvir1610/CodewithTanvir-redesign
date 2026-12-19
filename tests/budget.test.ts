import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BUDGETS, CUSTOM_BUDGET, CUSTOM_BUDGET_LEAD_LABEL, isCustomBudget, leadBudgetLabel } from '../src/lib/leads/budget.ts'

test('"Not sure yet" is one of the budget choices', () => {
  assert.ok((BUDGETS as readonly string[]).includes(CUSTOM_BUDGET))
})

test('"Not sure yet" is saved and alerted as a custom-quote request', () => {
  assert.equal(leadBudgetLabel('Not sure yet'), CUSTOM_BUDGET_LEAD_LABEL)
  assert.equal(leadBudgetLabel('  not sure yet '), CUSTOM_BUDGET_LEAD_LABEL)
  assert.ok(isCustomBudget(CUSTOM_BUDGET_LEAD_LABEL))
  assert.ok(CUSTOM_BUDGET_LEAD_LABEL.length <= 60) // fits the route's budget limit
})

test('other budgets and an empty budget are left as they are', () => {
  assert.equal(leadBudgetLabel('Under ₹25,000'), 'Under ₹25,000')
  assert.equal(leadBudgetLabel(''), '')
  assert.equal(leadBudgetLabel(undefined), '')
  assert.equal(isCustomBudget('₹25,000–₹75,000'), false)
  assert.equal(isCustomBudget(''), false)
})
