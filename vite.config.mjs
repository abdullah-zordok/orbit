import {defineConfig} from 'vite'

// Keep only the entry stylesheet on the HTML response. Vite still loads each
// instrument's own CSS with its dynamic import. The generated URLs are root-relative.
export default defineConfig({
 // Textures stay separate files, so one view never downloads another view's maps.
 build:{assetsInlineLimit:file=>file.endsWith('.webp')?false:undefined},
 plugins:[{
  name:'orbit-entry-css',
  apply:'build',
  transformIndexHtml:{
   order:'post',
   handler(html,{bundle}){
    return html.replace(/<link rel="stylesheet"[^>]* href="\/(assets\/index-[\w-]+\.css)"[^>]*>/g,(link,path)=>{
     const file=bundle?.[path]
     if(file?.type!=='asset'||typeof file.source!=='string'||/<\/style/i.test(file.source))return link
     return '<style>'+file.source+'</style>'
    })
   }
  }
 }]
})
