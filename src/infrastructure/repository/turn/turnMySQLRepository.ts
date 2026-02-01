import mysql from 'mysql2/promise'
import { Turn } from "../../../domain/model/turn/turn";
import { TurnGateway } from './turnGateWay';
import { SquareGateway } from '../../squareGateway';
import { MoveGateWay } from '../../moveGateway';
import { Move } from '../../../domain/model/turn/move';
import { Point } from '../../../domain/model/turn/point';
import { toDisc } from '../../../domain/model/turn/disc';
import { Board } from '../../../domain/model/turn/board';
import { DomainError } from '../../../domain/error/domainError';
import { TurnRepository } from '../../../domain/model/turn/turnReopsitory';

const turnGateway = new TurnGateway()
const squareGateway = new SquareGateway()
const moveGateway = new MoveGateWay()

export class TurnMySQLRepository implements TurnRepository{
    async findForGmaeIdAndTurnCount(
        conn:mysql.Connection,
        gameId:number,
        turnCount:number
    ):Promise<Turn>{
        const turnSelectResult = await turnGateway.findForGameIdAndTurnCount(conn, gameId, turnCount)

        if(!turnSelectResult){
            throw new DomainError('SpecifiedTurnNotFound', 'turn record not found')
        }

        const squareSelectResult = await squareGateway.findForTurnId(conn, turnSelectResult.id)

        const board = Array.from(Array(8)).map(() => Array.from(Array(8)))

        squareSelectResult.forEach((square) => {
            board[square.y][square.x] = square.disc
        })

        const moveRecord = await moveGateway.findForTurnId(conn, turnSelectResult.id)
        
        let move : Move | undefined
        
        if(moveRecord){
            move = new Move(
                toDisc(moveRecord.disc),
                new Point(moveRecord.x, moveRecord.y)
            )
        }

        const nextDisc = turnSelectResult.nextDisc === null ? undefined : toDisc(turnSelectResult.nextDisc)

        return new Turn(
            gameId,
            turnCount,
            nextDisc,
            move,
            new Board(board),
            turnSelectResult.endAt
        )
    }

    async save(
        conn:mysql.Connection,
        turn:Turn
    ){
        const turnInsertResult = await turnGateway.insert(
            conn, 
            turn.gameId, 
            turn.turnCount, 
            turn.nextDisc, 
            turn.endAt
        )

        await squareGateway.insertAll(conn, turnInsertResult.id, turn.board.discs)

        if(turn.move){
            await moveGateway.insert(conn, turnInsertResult.id, turn.move.disc, turn.move.point.x, turn.move.point.y)
        }
    }
}