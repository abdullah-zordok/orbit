/// <reference types="vite/client" />
// Solar System Scope maps (CC BY 4.0, see ASSETS.md). Each file downloads only when a view asks for it.
const files=import.meta.glob<string>('./textures/*.webp',{eager:true,query:'?url',import:'default'})
export async function picture(key:string){
 const img=new Image()
 img.src=files['./textures/'+key+'.webp']
 await img.decode()
 return img
}
