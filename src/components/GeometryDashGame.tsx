import { useState, useEffect, useCallback, useRef } from 'react'
import './GeometryDashGame.css'

interface Position {
  x: number
  y: number
}

const GeometryDashGame = () => {
  const [playerPos, setPlayerPos] = useState<Position>({ x: 50, y: 300 })
  const [isJumping, setIsJumping] = useState(false)
  const [gameStarted, setGameStarted] = useState(false)
  const [gameWon, setGameWon] = useState(false)
  const gameLoopRef = useRef<number>()

  const obstacles = [
    { x: 300, y: 350, width: 30, height: 30 },
    { x: 500, y: 320, width: 30, height: 60 },
    { x: 700, y: 350, width: 30, height: 30 },
    { x: 900, y: 300, width: 30, height: 80 }
  ]

  const handleKeyPress = useCallback((event: KeyboardEvent) => {
    if (event.key.toLowerCase() === 'r') {
      if (!gameStarted && !gameWon) {
        startGame()
      } else {
        resetGame()
      }
    }
    
    if (!gameStarted || gameWon) return

    if (event.key.toLowerCase() === 'w' && !isJumping) {
      setIsJumping(true)
      setPlayerPos(prev => ({ ...prev, y: prev.y - 80 }))
      setTimeout(() => {
        setPlayerPos(prev => ({ ...prev, y: prev.y + 80 }))
        setIsJumping(false)
      }, 300)
    }
  }, [gameStarted, isJumping, gameWon])

  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [handleKeyPress])

  useEffect(() => {
    if (gameStarted && !gameWon) {
      const gameLoop = () => {
        setPlayerPos(prev => {
          const newX = prev.x + 2
          if (newX > 850) {
            setGameWon(true)
            return prev
          }
          return { ...prev, x: newX }
        })
        gameLoopRef.current = requestAnimationFrame(gameLoop)
      }
      gameLoopRef.current = requestAnimationFrame(gameLoop)
    }
    return () => {
      if (gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current)
      }
    }
  }, [gameStarted, gameWon])

  const checkCollision = () => {
    return obstacles.some(obstacle => 
      playerPos.x < obstacle.x + obstacle.width &&
      playerPos.x + 30 > obstacle.x &&
      playerPos.y < obstacle.y + obstacle.height &&
      playerPos.y + 30 > obstacle.y
    )
  }

  const startGame = () => {
    setGameStarted(true)
    setGameWon(false)
    setPlayerPos({ x: 50, y: 300 })
  }

  const resetGame = () => {
    setGameStarted(false)
    setGameWon(false)
    setPlayerPos({ x: 50, y: 300 })
    setIsJumping(false)
    if (gameLoopRef.current) {
      cancelAnimationFrame(gameLoopRef.current)
    }
  }

  return (
    <div className="game-container">
      {!gameStarted ? (
        <div className="start-screen">
          <button onClick={startGame} className="start-button">
            Start Game
          </button>
          <p>Press R to start! Use W to jump!</p>
        </div>
      ) : gameWon ? (
        <div className="celebration">
          <h2>🎉 Congratulations! 🎉</h2>
          <p>You completed the level!</p>
          <button onClick={resetGame} className="restart-button">
            Play Again (R)
          </button>
        </div>
      ) : (
        <>
          <div className="game-area">
            <div 
              className="player"
              style={{ 
                left: `${playerPos.x}px`, 
                top: `${playerPos.y}px`,
                transition: isJumping ? 'top 0.3s ease-out' : 'none'
              }}
            >
              <div className="amazon-q-logo">Q</div>
            </div>
            
            {obstacles.map((obstacle, index) => (
              <div
                key={index}
                className="obstacle"
                style={{
                  left: `${obstacle.x}px`,
                  top: `${obstacle.y}px`,
                  width: `${obstacle.width}px`,
                  height: `${obstacle.height}px`
                }}
              />
            ))}
            
            <div className="ground" />
          </div>
          
          {checkCollision() && (
            <div className="game-over">
              <h2>Game Over!</h2>
              <button onClick={resetGame} className="restart-button">
                Restart
              </button>
            </div>
          )}
          
          <div className="controls">
            <p>W: Jump | R: Restart</p>
          </div>
        </>
      )}
    </div>
  )
}

export default GeometryDashGame