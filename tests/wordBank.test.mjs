import test from 'node:test'
import assert from 'node:assert/strict'
import { nextCardFromProgress, reviewIntervalMs } from '../src/utils/wordBank.js'

const day=86400000
const at=Date.UTC(2026,10,28,14,0,0)
test('Intervals increase with the existing mastery score',()=>{
  assert.equal(reviewIntervalMs(10),day/4)
  assert.equal(reviewIntervalMs(45),day)
  assert.equal(reviewIntervalMs(75),day*3)
  assert.equal(reviewIntervalMs(100),day*7)
})
test('New learner starts with the first unique word',()=>{
  assert.equal(nextCardFromProgress({},'german',null,at)?.id,'de1')
})
test('Due reviews have priority without erasing the learning catalog',()=>{
  const map={de1:{mastery:100,ts:at-8*day}}
  assert.equal(nextCardFromProgress(map,'german',null,at)?.id,'de1')
})
test('Recent completed word is not immediately repeated',()=>{
  const map={de1:{mastery:100,ts:at}}
  assert.equal(nextCardFromProgress(map,'german',null,at)?.id,'de2')
})
test('Filtered weak review only returns allowed IDs',()=>{
  const map={de1:{mastery:100,ts:at},de2:{mastery:20,ts:at-2*day}}
  assert.equal(nextCardFromProgress(map,'german',['de2'],at)?.id,'de2')
})
