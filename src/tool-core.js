(function(g){
  const disclosure='Educational planning instrument; not legal advice. No data is transmitted.';
  const csvCell=value=>{let s=String(value??'');if(/^\s*[=+\-@]|^[\t\r\n]/.test(s))s="'"+s;return `"${s.replaceAll('"','""')}"`};
  const snapshot=(tool,version,state,now=new Date().toISOString())=>({tool,version,generated_at:now,disclosure,...state});
  const toCSV=meta=>'field,value\n'+Object.entries(meta).map(([k,v])=>`${csvCell(k)},${csvCell(v)}`).join('\n');
  const inline=value=>String(value??'').replace(/\r\n?|\n/g,' ').replace(/[\\`*_\[\]<>]/g,'\\$&');
  const noteBlock=value=>{
    const text=String(value??'').replace(/\r\n?/g,'\n');
    const length=(text.match(/~+/g)||[]).reduce((max,run)=>Math.max(max,run.length+1),3);
    const fence='~'.repeat(length);
    return `${fence}text\n${text}\n${fence}`;
  };
  const toMarkdown=(title,meta)=>{
    const reserved=new Set(['tool','version','generated_at','disclosure','working_note','working_note_label']);
    const fields=Object.entries(meta)
      .filter(([key])=>!reserved.has(key)&&!(key.endsWith('_label')&&Object.hasOwn(meta,key.slice(0,-6))))
      .map(([key,value])=>{
        const answer=value===true?'checked':value===false?'unchecked':inline(value);
        const label=meta[`${key}_label`];
        return `- ${key}: ${answer}${label?` (${inline(label)})`:''}`;
      }).join('\n');
    const note=Object.hasOwn(meta,'working_note')
      ? `\n\n## Working note\n\n${meta.working_note_label?`${inline(meta.working_note_label)}\n\n`:''}${noteBlock(meta.working_note)}`
      : '';
    return `# ${title}\n\n- Tool: ${meta.tool}\n- Version: ${meta.version}\n- Generated: ${meta.generated_at}\n- Disclosure: ${meta.disclosure}\n\n## Complete state\n${fields}${note}`;
  };
  g.I1ToolCore={disclosure,csvCell,snapshot,toCSV,toMarkdown};
})(globalThis);
