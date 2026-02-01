## start to play a game
POST /api/games

## watch on the board
get a latest turn 
GET /api/games/latest/turn/{turn count}

```json
    {
        "turnCount":1,
        "board":[
            [0,0,0,0,0,0,0,0],
            [0,0,0,0,0,0,0,0],
            [0,0,0,0,0,0,0,0],
            [0,0,0,1,2,0,0,0],
            [0,0,0,2,1,0,0,0],
            [0,0,0,0,0,0,0,0],
            [0,0,0,0,0,0,0,0],
            [0,0,0,0,0,0,0,0]
        ],
        "nextDisc":1,
        "winnerDisc":1
    }
```

- take turn pieces
register turns

POST /api/games/latest/turn

```json
    {
        "turnCount":1,
        "move"{
            "disc":1,
            "x":0,
            "y":0
        }
    }
```
- judge the winner
include in  "watch on the board" api request

- show a view of previous game results
GET /api/games

response body
```json
    {
        "games":[
            {
                "id":1,
                "winner":1,
                "startedAt":"YYYY-MM-DD"
            },
                        {
                "id":2,
                "winner":0,
                "startedAt":"YYYY-MM-DD"
            }
        ]
    }
```
