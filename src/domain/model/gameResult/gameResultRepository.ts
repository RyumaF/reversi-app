import { GameRecord } from "../../../infrastructure/repository/game/gameRecord";
import { GameResultGateway } from "../../../infrastructure/repository/gameResult/gameResultGateway";
import { GameResultRecord } from "../../../infrastructure/repository/gameResult/gameResultRecord";
import { GameResult } from "./gameResult";
import mysql from 'mysql2/promise'
import { toWinnerDisc } from "./winnerDisc";

export interface GameResultRepository{
    findForGameId(conn:mysql.Connection, gameId:number):Promise<GameResult|undefined>

    save(conn:mysql.Connection, gameResult:GameResult):Promise<void>
}