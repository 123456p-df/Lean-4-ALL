import test, {after} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import { milLessons as lessons, exercise } from '../src/course/lessons.ts'
import { prepare } from '../server/runtime.mjs'
import { Worker } from '../server/worker.mjs'
import { normalize } from '../server/normalize.mjs'

const worker = new Worker(prepare())
after(() => worker.close())
for (const l of lessons) {
  test(l.id + ' ' + l.title, async () => {
    const book = JSON.parse(readFileSync('public/book/' + l.id + '.json','utf8'))
    assert(book.heading.startsWith(l.id + '. '))
    assert(book.blocks.length)
    const check = async code => normalize(code, await worker.run({code, symbol:l.symbol}))
    const result = await check(l.example)
    assert.equal(result.status, 'proved', JSON.stringify(result.messages))
    assert(result.steps.length > 0)
    assert.equal(result.detail?.name, l.symbol)
    const task = await check(exercise(l))
    assert.equal(task.status, 'incomplete', JSON.stringify(task.messages))
    const solved = await check(l.starter + '\n  ' + l.solution)
    assert.equal(solved.status, 'proved', JSON.stringify(solved.messages))
    assert(!solved.steps.some(s => s.placeholder))
  })
}
