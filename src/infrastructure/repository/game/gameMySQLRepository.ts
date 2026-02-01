import sql from 'mysql2/promise'
import { Game } from "../../../domain/model/game/game"
import { GameGateway } from './game_Gateway'
import { GameRepository } from '../../../domain/model/game/gameRepository'

const gameGateway = new GameGateway()

export class GameMySQLRepository implements GameRepository{
    async findLatest(conn:sql.Connection):Promise<Game | undefined>{
        const gameRecord = await gameGateway.findLatest(conn)

        if(!gameRecord)return undefined

        return new Game(gameRecord.id, gameRecord.startedAt)
    }

    async save(conn:sql.Connection, game:Game):Promise<Game>{
         const gameRecord = await gameGateway.insert(conn, game.startedAt)

         return new Game(gameRecord.id, gameRecord.startedAt)
    }
}