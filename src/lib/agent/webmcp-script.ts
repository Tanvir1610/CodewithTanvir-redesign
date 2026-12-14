/**
 * WebMCP registration as a tiny inline <head> script (see app/layout.tsx).
 *
 * It runs while the HTML is parsed, so the tools exist before DOMContentLoaded. A React
 * effect would only register them after hydration, which often lands after the `load` event,
 * and agents that inspect the page at load would see no tools.
 *
 * Tools are read-only; each one runs on the site's MCP server (/mcp). Uses
 * document.modelContext (current Chrome) or navigator.modelContext (older builds, polyfills).
 */
export type WebMcpToolSpec = { name: string; description: string; inputSchema: Record<string, unknown> }

export function webMcpScript(tools: WebMcpToolSpec[]): string {
  // JSON inside <script>: escape "<" so the content can never close the tag.
  const data = JSON.stringify(tools).replace(/</g, '\\u003c')
  return `(function(){
var mc=document.modelContext||navigator.modelContext;
if(!mc||typeof mc.registerTool!=='function')return;
function call(name,input,signal){
return fetch('/mcp',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json, text/event-stream'},
body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name:name,arguments:input||{}}}),signal:signal})
.then(function(r){return r.json()}).then(function(m){
if(m.error)throw new Error(m.error.message);
var res=m.result||{},text=(res.content&&res.content[0]&&res.content[0].text)||'';
if(res.isError)throw new Error(text||'Tool failed');
return res.structuredContent!==undefined?res.structuredContent:text;});
}
${data}.forEach(function(t){
try{
var r=mc.registerTool({name:t.name,description:t.description,inputSchema:t.inputSchema,annotations:{readOnlyHint:true},
execute:function(input,ctx){return call(t.name,input,ctx&&ctx.signal)}});
if(r&&typeof r.catch==='function')r.catch(function(){});
}catch(e){}
});
})();`
}
