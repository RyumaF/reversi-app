import sql from 'mysql2/promise'
import { Game } from "./game"

export interface GameRepository{
    findLatest(conn:sql.Connection):Promise<Game | undefined>

    save(conn:sql.Connection, game:Game):Promise<Game>
}