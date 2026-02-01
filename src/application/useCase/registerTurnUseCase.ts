import { connectMysql } from "../../infrastructure/connection"
import { GameResult } from "../../domain/model/gameResult/gameResult"
import { Board } from "../../domain/model/turn/board"
import { Disc, toDisc } from "../../domain/model/turn/disc"
import { Point } from "../../domain/model/turn/point"
import { Turn } from "../../domain/model/turn/turn"
import { ApplicationError } from "../error/applicationError"
import { TurnRepository } from "../../domain/model/turn/turnReopsitory"
import { GameRepository } from "../../domain/model/game/gameRepository"
import { GameResultRepository } from "../../domain/model/gameResult/gameResultRepository"

export class RegisterTurnUseCase{
    constructor(private _turnRepository:TurnRepository,
        private _gameRepository:GameRepository,
        private _gameResultRepository:GameResultRepository
    ){}
        async run(turnCount: number, disc: Disc, point: Point) {
            const conn = await connectMysql()
    
            try {
                const gameRecord = await this._gameRepository.findLatest(conn)
    
                if (!gameRecord) {
                    throw new ApplicationError('LatestGameNotFound', 'game Record not found')
                }
    
                if (!gameRecord.id) {
                    throw new Error('game id does not exist')
                }
    
                const previousTurnCount = turnCount - 1
    
                const turn = await this._turnRepository.findForGmaeIdAndTurnCount(conn, gameRecord.id, previousTurnCount)
    
                const previousTurn = new Turn(
                    gameRecord.id,
                    previousTurnCount,
                    toDisc(turn.nextDisc),
                    undefined,
                    new Board(turn.board.discs),
                    turn.endAt
                )
    
                // hit a disc
                const newTurn = previousTurn.placeNext(disc, point)
    
                // save a turn
                await this._turnRepository.save(conn, newTurn)
    
                // if the game is over, save a game result
                if (newTurn.gameEnded()) {
                    const winnerDisc = newTurn.winnerDisc()
                    const gameResult = new GameResult(gameRecord.id, winnerDisc, newTurn.endAt)
    
                    await this._gameResultRepository.save(conn, gameResult)
                }
    
                await conn.commit()
            } finally {
                conn.end()
            }
        }
}