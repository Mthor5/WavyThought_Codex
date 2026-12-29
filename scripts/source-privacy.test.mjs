import { strict as assert } from 'node:assert'
import { readFile, readdir } from 'node:fs/promises'
import { join } from 'node:path'
import { test } from 'node:test'
import { sanitizeJpeg } from './sanitize-photos.mjs'

test('source JPEGs in the public repository contain no unapproved metadata', async () => {
  for (const directory of ['public', 'src/assets']) {
    for (const name of await readdir(directory, { recursive: true })) {
      if (!/\.jpe?g$/i.test(name)) continue
      const path = join(directory, name)
      const content = await readFile(path)
      assert.ok(
        content.equals(sanitizeJpeg(content)),
        `Clean source metadata before sharing ${path}`
      )
    }
  }
})
