import { connectMysql } from "../../infrastructure/connection"
import { Game } from "../../domain/model/game/game"
import { firstTurn } from "../../domain/model/turn/turn"
import { TurnRepository } from "../../domain/model/turn/turnReopsitory"
import { GameRepository } from "../../domain/model/game/gameRepository"

export class StartNewGameUseCase {
    constructor(private _turnRepository:TurnRepository,private _gameRepository:GameRepository){}
    async run(){
        const startedAt = new Date()
        const conn = await connectMysql()

        try {
            await conn.beginTransaction()

            const game = await this._gameRepository.save(conn, new Game(undefined, startedAt))

            if(!game.id){
                throw new Error('game id does not exist')
            }

            const turn = firstTurn(game.id, startedAt)

            await this._turnRepository.save(conn, turn)

            await conn.commit()
        } catch (e) {
            console.log(e)
            console.log('DBerror')
        } finally {
            conn.end()
        }
    }
}