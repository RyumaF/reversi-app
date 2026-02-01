import { connectMysql } from "../../infrastructure/connection"
import { GameResult } from "../../domain/model/gameResult/gameResult"
import { ApplicationError } from "../error/applicationError"
import { TurnRepository } from "../../domain/model/turn/turnReopsitory"
import { GameRepository } from "../../domain/model/game/gameRepository"
import { GameResultRepository } from "../../domain/model/gameResult/gameResultRepository"

class createResBody {
    constructor(
        private _turnCount: number,
        private _board: number[][],
        private _nextDisc: number | undefined,
        private _winnerDisc: number | undefined
    ) { }
    get turnCount() {
        return this._turnCount
    }
    get board() {
        return this._board
    }
    get nextDisc() {
        return this._nextDisc
    }
    get winnerDisc() {
        return this._winnerDisc
    }
}

export class FindLatestTurnByTurnCountUseCase {
    constructor(private _turnRepository:TurnRepository,
        private _gameRepository:GameRepository,
        private _gameResultRepository:GameResultRepository
    ){}
    async run(turnCount: number): Promise<createResBody | undefined> {
        const conn = await connectMysql()

        try {
            const gameRecord = await this._gameRepository.findLatest(conn)

            if (!gameRecord) {
                throw new ApplicationError('LatestGameNotFound', 'game Record not found')
            }

            if (!gameRecord.id) {
                throw new Error('game id does not exist')
            }

            const turn = await this._turnRepository.findForGmaeIdAndTurnCount(conn, gameRecord.id, turnCount)

            let gameResult: GameResult | undefined

            if (turn.gameEnded()) {
                gameResult = await this._gameResultRepository.findForGameId(conn, gameRecord.id)
            }

            return new createResBody(turnCount, turn.board.discs, turn.nextDisc, gameResult?.winnerDisc)

        } finally {
            await conn.end()
        }
    }
}