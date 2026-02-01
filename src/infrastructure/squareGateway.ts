import { SquareRecord } from "./squareRecord";
import mysql from 'mysql2/promise'

export class SquareGateway{
    async findForTurnId(
        conn:mysql.Connection,
        turnId:number
    ):Promise<SquareRecord[]>{
        const squareSelectResult = await conn.execute<mysql.RowDataPacket[]>(
            'select id, turn_id, x, y, disc from squares where turn_id = ?',
            [turnId]
        )

        const records = squareSelectResult[0]

        return records.map(r =>{
            return new SquareRecord(
                r['id'],
                r['turn_id'],
                r['x'],
                r['y'],
                r['disc']
            )
        })
    }

    async insertAll(
        conn:mysql.Connection,
        turnId:number,
        board:number[][]
    ){
        const squareCount = board.map(l => l.length).reduce((num1, num2) => num1 + num2, 0)
        const squaresInsertSql = 'INSERT INTO squares (turn_id, x, y, disc) values ' +
            Array.from(Array(squareCount)).map((() => '(?,?,?,?)')).join(',')

        const squareInsertValues: any[] = []
        board.forEach((line, y) => {
            line.forEach((disc, x) => {
                squareInsertValues.push(turnId)
                squareInsertValues.push(x)
                squareInsertValues.push(y)
                squareInsertValues.push(disc)
            })
        })

        await conn.execute(squaresInsertSql, squareInsertValues)
    }
}