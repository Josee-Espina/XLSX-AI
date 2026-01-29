import { GoogleGenAI } from '@google/genai'
import express from 'express'
import cors from 'cors'
process.loadEnvFile()

const app = express()
const PORT = process.env.PORT ?? '3000'

/* app.use(cors(
  {
    origin: (origin, callback) => {
      const AcceptedOrigins = ['http://localhost:5173']
      if (AcceptedOrigins.includes(origin)) {
        return callback(null, true)
      }
      if (!origin) {
        return callback(null, true)
      }
      return callback(new Error('Not allowed CORS'))
    }
  }
)) */

// cors '*'
app.use(cors())

const ai = new GoogleGenAI({})

async function main ({ prompt, data }) {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: [JSON.stringify(data), prompt],
    config: {
      systemInstruction: 'Eres parte de una aplicacion que modifica archivos. te llegaran datos en formato json y tu debes devolverlo modificado segun lo que se te indique por el usuario. Si hay un campo de que diga empty o algo asi simplemente ignoralo',
      responseMimeType: 'application/json'
    }
  })
  return JSON.parse(response.text)
}
app.use(express.json())
app.post('/', async (req, res) => {
  const { prompt, data } = req.body

  const result = await main({ prompt, data })
  console.log(result)
  res.json({ data: result })
})

app.listen(PORT, () => {
  console.log(`app liste on port ${PORT}`)
})
