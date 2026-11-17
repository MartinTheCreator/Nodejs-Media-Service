import express, {
  type Request,
  type Response,
  type NextFunction,
} from 'express'

process.loadEnvFile()

const PORT: string = process.env.PORT || '3000'

const app = express()

app.use(express.json())
app.use((req: Request, res: Response, next: NextFunction) => {})

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
