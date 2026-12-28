import * as store from '@vercel/blob'
import { handler } from '../server/flight-log.mjs'

export default handler(store, process.env)
