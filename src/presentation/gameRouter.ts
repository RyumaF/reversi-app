import express from 'express'
import { GameMySQLRepository } from '../infrastructure/repository/game/gameMySQLRepository'
import { TurnMySQLRepository } from '../infrastructure/repository/turn/turnMySQLRepository'
import { StartNewGameUseCase } from '../application/useCase/startNewGameUseCase'
import { FindLastGamesUseCase } from '../application/useCase/findLastGamesUseCase'
import { FindLastGamesMySQLQueryService } from '../infrastructure/query/findLastGamesMySQLQueryService'

export const gamerRouter = express.Router()

const startNewGameUseCase = new StartNewGameUseCase(new TurnMySQLRepository,new GameMySQLRepository)

const findLastGameUseCase = new FindLastGamesUseCase(new FindLastGamesMySQLQueryService)

interface GetGamesResponseBody{
    games:{
        id:number,
        darkMoveCount:number,
        lightMoveCount:number,
        winnerDisc:number,
        startedAt:Date,
        endAt:Date
    }[]
}

gamerRouter.get('/api/games',async(req,res:express.Response<GetGamesResponseBody>)=>{
    const output = await findLastGameUseCase.run()

    const responseBodyGames = output.map(g=>{
        return {
            id:g.gameId,
            darkMoveCount:g.darkMoveCount,
            lightMoveCount:g.lightMoveCount,
            winnerDisc:g.winnerDisc,
            startedAt:g.startedAt,
            endAt:g.endAt
        }
    })

    const responseBody = {
        games:responseBodyGames
    }

    res.json(responseBody)
})

gamerRouter.post('/api/games', async (req, res) => {
    await startNewGameUseCase.run()

    res.status(201).end()
})