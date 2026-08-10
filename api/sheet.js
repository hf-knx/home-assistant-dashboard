export default async function handler(req,res){
const SHEET_ID='1WfSsdX_a5bKxoJ7amCVeInPJgV6lWIb7kmE6WEbI3rk',GID='0';
try{
const [pageResponse,dataResponse]=await Promise.all([
fetch(`https://docs.google.com/spreadsheets/d/${SHEET_ID}/edit?gid=${GID}`),
fetch(`https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?gid=${GID}&tqx=out:json&_=${Date.now()}`)
]);
if(!dataResponse.ok)throw new Error('Google Sheet is not publicly readable');
let sheetName='Google Sheet Dashboard';
if(pageResponse.ok){const html=await pageResponse.text();const og=html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i)||html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:title["']/i);const title=html.match(/<title>(.*?)<\/title>/is);sheetName=(og?.[1]||title?.[1]||sheetName).replace(/\s*-\s*Google (Sheets|Drive).*$/i,'').replace(/&amp;/g,'&').replace(/&#39;/g,"'").replace(/&quot;/g,'"').trim()}
const text=await dataResponse.text(),match=text.match(/setResponse\((.*)\);?$/s);if(!match)throw new Error('Unexpected Google response');const payload=JSON.parse(match[1]);
res.setHeader('Cache-Control','s-maxage=300, stale-while-revalidate=60');res.status(200).json({sheetName,table:payload.table});
}catch(error){res.status(500).json({error:error.message||'Unable to load Google Sheet'})}}
