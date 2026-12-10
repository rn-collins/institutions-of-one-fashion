import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {reviewFields,toolReview} from '../scripts/tool-review.mjs';

test('image ownership and human authorship tools record two independent review scopes',()=>{
  assert.deepEqual(Object.keys(toolReview),['CO03','CO08']);
  const names={CO03:['source_handling','publication_use'],CO08:['input_use','intended_use']};
  const escape=x=>x.replaceAll('"','&quot;');
  for(const id of Object.keys(names)){
    const html=reviewFields({id},escape);
    assert.deepEqual([...html.matchAll(/<label>[^<]+<select name="([^"]+)" data-state-label="[^"]+">/g)].map(m=>m[1]),names[id]);
    assert.equal((html.match(/<select[^>]*><option value="unreviewed">Not reviewed<\/option>/g)||[]).length,2);
    for(const state of ['documented','outside-scope','needs-follow-up','not-applicable'])assert.equal((html.match(new RegExp('value="'+state+'"','g'))||[]).length,2);
    assert.doesNotMatch(html,/cleared|ready to publish|approved for release/i);
  }
});

test('published worksheet format changes do not rotate existing browser storage or include a study brand',()=>{
  const builder=readFileSync(new URL('../scripts/build.mjs',import.meta.url),'utf8');
  assert.match(builder,/data-storage-version="1\.2"/);
  assert.match(builder,/aria-labelledby="\$\{id\}-title"/);
  assert.match(builder,/aria-describedby="\$\{id\}-scope"/);
  const behavior=readFileSync(new URL('../src/site.js',import.meta.url),'utf8');
  assert.match(behavior,/form\.dataset\.storageVersion\|\|form\.dataset\.version/);
  assert.match(behavior,/element\.dataset\.stateLabel/);
  assert.doesNotMatch(JSON.stringify(toolReview),/campaign release card|nulawlab|residency/i);
});
