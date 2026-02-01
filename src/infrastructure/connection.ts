import mysql from 'mysql2/promise'

export async function connectMysql() {
    return await mysql.createConnection({
        host: '127.0.0.1',
        database: 'reversi',
        user: 'reversi',
        password: 'password'
    })
}