import React, { useState, useEffect } from "react";
import {View,Text,StyleSheet,Dimensions,TouchableOpacity,} from "react-native";
import {Accelerometer} from "expo-sensors";
import {LinearGradient} from "expo-linear-gradient";

const {width: screenWidth,height:screenHeight}=Dimensions.get("window");

const PLAYER_SIZE = 60;
const STONE_SIZE = 40;

export default function App() {
  const [playerX,setPlayerX] = useState((screenWidth - PLAYER_SIZE) / 2);
  const [stones, setStones] = useState([]);
  const [score, setScore] = useState(0);

  const [lives, setLives] = useState(3);
  const [gameOver, setGameOver] = useState(false);

  
  useEffect(() => {
    Accelerometer.setUpdateInterval(80);
    const sub = Accelerometer.addListener(({ x }) => {
      const move = playerX - x * 30;
      const limited = Math.max(0, Math.min(move, screenWidth - PLAYER_SIZE));
      setPlayerX(limited);
    });
    return () => sub.remove();
  }, [playerX]);

 
  useEffect(() => {
    if (gameOver) return;

    const interval = setInterval(() => {
      const stone = {
        id: Date.now(),
        x: Math.random() * (screenWidth - STONE_SIZE),
        y: 0,
      };
      setStones((prev) => [...prev, stone]);
    }, 900);

    return () => clearInterval(interval);
  }, [gameOver]);

 
  useEffect(() => {
    if (gameOver) return;

    const interval = setInterval(() => {
      setStones((prev) =>
        prev
          .map((s) => ({ ...s, y: s.y + 5 }))
          .filter((s) => {
           
            const hitX =
              playerX < s.x + STONE_SIZE && playerX + PLAYER_SIZE > s.x;
            const hitY = s.y + STONE_SIZE > screenHeight - PLAYER_SIZE - 20;

            if (hitX && hitY) {
              setLives((l) => {
                if (l - 1 <= 0) setGameOver(true);
                return l - 1;
              });
              return false; 
            }

           
            return s.y < screenHeight;
          })
      );
    }, 30);

    return () => clearInterval(interval);
  }, [playerX, gameOver]);

  
  useEffect(() => {
    if (gameOver) return;

    const timer = setInterval(() => setScore((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [gameOver]);

  const restart = () => {
    setPlayerX((screenWidth - PLAYER_SIZE) / 2);
    setStones([]);
    setScore(0);
    setLives(3);
    setGameOver(false);
  };

  return (
    <LinearGradient
      colors={["#000428", "#004e92"]}
      style={styles.container}
    >
      {stones.map((s) => (
        <View
          key={s.id}
          style={[
            styles.stone,
            { left: s.x, top: s.y },
          ]}
        />
      ))}

      <View
        style={[
          styles.player,
          { left: playerX },
        ]}
      />

      <Text style={styles.score}>⏳ Score: {score}</Text>
      <Text style={styles.lives}>❤️ Lives: {lives}</Text>

      {gameOver && (
        <View style={styles.overlay}>
          <View style={styles.box}>
            <Text style={styles.overText}>GAME OVER</Text>
            <Text style={styles.finalScore}>Score: {score}</Text>

            <TouchableOpacity style={styles.button} onPress={restart}>
              <Text style={styles.btnText}>Restart</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  player: {
    position: "absolute",
    bottom: 30,
    width: PLAYER_SIZE,
    height: PLAYER_SIZE,
    backgroundColor: "#4bff62",
    borderRadius: 12,
  },
  stone: {
    position: "absolute",
    width: STONE_SIZE,
    height: STONE_SIZE,
    backgroundColor: "#ff4b4b",
    borderRadius: 8,
  },
  score: {
    position: "absolute",
    top: 60,
    left: 20,
    color: "#fff",
    fontSize: 26,
    fontWeight: "bold",
  },
  lives: {
    position: "absolute",
    top: 100,
    left: 20,
    color: "#ffb3b3",
    fontSize: 22,
    fontWeight: "bold",
  },
  overlay: {
    position: "absolute",
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
  box: {
    backgroundColor: "rgba(255,255,255,0.15)",
    padding: 30,
    borderRadius: 15,
    width: "70%",
    alignItems: "center",
  },
  overText: { fontSize: 32, color: "#fff", marginBottom: 10 },
  finalScore: { fontSize: 22, color: "#fff", marginBottom: 20 },
  button: {
    backgroundColor: "#fff",
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 10,
  },
  btnText: { fontSize: 18, fontWeight: "bold" },
});
