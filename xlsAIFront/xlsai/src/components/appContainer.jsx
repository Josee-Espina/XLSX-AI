import { useRef } from "react"
import {read,utils,writeFile} from "xlsx"
import debounce from "just-debounce-it"
import { useState } from "react"
export function AppContainer(){
    const excelRef= useRef(null)
    const promptRef=useRef(null)
    const [loading,setLoading]=useState(null)
    const [status,setStatus]=useState("Agregue un archivo para comenzar excel")
    
    const fn=async function handleButton(){
       
        if(promptRef.current.value=='')return setStatus("Coloque instrucciones porfavor")
            if(loading!=null) return setStatus("Espera a que termine la consulta actual")
        try {
            const rawData=excelRef?.current.files[0]
            const data= await rawData.arrayBuffer()
            const workBook=read(data)
            const sheetNames=workBook.SheetNames

             setLoading(true)
            setStatus("cargando")
            const sheetJSON=utils.sheet_to_json(workBook.Sheets[sheetNames[0]])
            try{
            const raw=await fetch("http://localhost:3001",{
                method:"POST",
                headers: { "Content-Type": "application/json" },
                body:JSON.stringify({
                    prompt:promptRef.current.value,
                    data:sheetJSON
                })
            })
            const datafetch=await raw.json()
            
            const jsonSheet=utils.json_to_sheet(datafetch.data)
            const newWorkBook=utils.book_new()
           
            utils.book_append_sheet(newWorkBook,jsonSheet)
            
            writeFile(newWorkBook,"xlsai.xlsx")
            setStatus("Operacion Exitosa")
            setLoading(null)
        }catch(e){
            setStatus("error del servidor")
            setLoading(null)
            return e
        }
        } catch (e) {
            setStatus("Coloque un archive valido")
            setLoading(null)
            return e
        }
      
           
         
        
        

    }
    const fnDebounce=debounce(()=>fn(),500,true)
    return(
        <>

        <div className="fixed inset-0 -z-10 bg-linear-to-br from-gray-900 via-emerald-950 to-emerald-900" />

        <main className="flex relative h-dvh justify-center items-center">
            <div className="bg-gray-800 shadow-sm shadow-green-300 rounded-2xl p-6 flex flex-col gap-4">
                <h1 className="text-white text-lg font-semibold">Modificar Excel con IA</h1>
                <p className="text-gray-300 text-sm">Arrastra o selecciona un archivo .xlsx. Describe la modificación que quieres.</p>

                <input type="file" accept=".xlsx,.xls" ref={excelRef} className="bg-gray-700 text-gray-100 p-2 rounded border border-gray-700 " />

                <textarea ref={promptRef} placeholder="Instrucciones para la IA..." className="resize-none h-24 bg-gray-700 text-gray-100 p-2 rounded border border-gray-700 "></textarea>
                <button className="bg-gray-500 rounded-sm font-bold font-sans" onClick={()=>fnDebounce()}>Enviar</button>
                { loading==null ? <div className="bg-emerald-900 trasition delay-150 duration-300 ease-in  text-white p-2 rounded text-sm text-center">{status}</div>:<div className="bg-emerald-600 delay-150 duration-300 ease-in text-white p-2 rounded text-sm text-center">{status}</div>}
            </div>
        </main>
        </>
    )
}
